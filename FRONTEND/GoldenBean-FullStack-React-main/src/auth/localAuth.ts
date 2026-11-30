// Autenticación local: formularios propios + backend (login-service / register-service).
//
//   POST /api-v1/register  { username, email, password }  -> 201
//   POST /api-v1/login     { username, password }         -> { token }
//
// El token es un JWT firmado por login-service con los claims:
//   sub = username, role = "ADMIN" | "USER", email, exp
// Se guarda en localStorage y se manda como "Authorization: Bearer <token>".
import { jwtDecode } from "jwt-decode";
import { API_URL } from "../config/api";
import type { AuthProvider, AuthUser, LoginCredentials, RegisterData } from "./types";

const TOKEN_KEY = "gb_token";
const ADMIN_ROLE = "ADMIN";

interface TokenPayload {
  sub?: string;
  role?: string;
  email?: string;
  exp?: number; // segundos desde epoch
}

const readToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const storeToken = (token: string) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* almacenamiento bloqueado: la sesión dura solo hasta recargar */
  }
};

const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* nada que limpiar */
  }
};

const decode = (token: string): TokenPayload | null => {
  try {
    return jwtDecode<TokenPayload>(token);
  } catch {
    return null;
  }
};

const isExpired = (payload: TokenPayload) =>
  typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();

/** Devuelve el token solo si existe, se puede leer y no ha caducado. */
const getValidToken = (): { token: string; payload: TokenPayload } | null => {
  const token = readToken();
  if (!token) return null;

  const payload = decode(token);
  if (!payload || !payload.sub || isExpired(payload)) {
    removeToken();
    return null;
  }
  return { token, payload };
};

/** POST JSON al backend con mensajes de error legibles. */
async function postJson<T>(path: string, body: unknown, fallbackError: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. ¿Están levantados los microservicios?");
  }

  if (!res.ok) {
    let message = fallbackError;
    try {
      const data = await res.json();
      if (data?.message) message = String(data.message);
    } catch {
      /* el backend no devolvió JSON: se usa el mensaje por defecto */
    }
    throw new Error(message);
  }

  // /register devuelve JSON, pero no dependemos de ello si viene vacío.
  try {
    return (await res.json()) as T;
  } catch {
    return undefined as T;
  }
}

export const localAuth: AuthProvider = {
  mode: "local",

  init() {
    // Nada que configurar: no hay SDK externo.
  },

  async getUser(): Promise<AuthUser | null> {
    const session = getValidToken();
    if (!session) return null;

    const { payload } = session;
    const username = payload.sub as string;

    return {
      username,
      email: payload.email ?? username,
      isAdmin: payload.role === ADMIN_ROLE,
    };
  },

  async getToken() {
    return getValidToken()?.token;
  },

  async signIn(credentials?: LoginCredentials) {
    if (!credentials) throw new Error("Debes ingresar usuario y contraseña");

    const data = await postJson<{ token?: string }>(
      "/api-v1/login",
      { username: credentials.username, password: credentials.password },
      "No se pudo iniciar sesión"
    );

    if (!data?.token) throw new Error("El servidor no devolvió un token");
    storeToken(data.token);
  },

  async signUp(data: RegisterData) {
    await postJson(
      "/api-v1/register",
      { username: data.username, email: data.email, password: data.password },
      "No se pudo completar el registro"
    );
  },

  async signOut() {
    removeToken();
  },

  subscribe(listener) {
    // Cierra/abre sesión en esta pestaña si cambia en otra.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== TOKEN_KEY) return;
      listener(e.newValue ? "signedIn" : "signedOut");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  },

  getExpiresAt() {
    const exp = getValidToken()?.payload.exp;
    return typeof exp === "number" ? exp * 1000 : null;
  },
};
