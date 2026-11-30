import type { AuthMode } from "../config/api";

export interface AuthUser {
  username: string;
  email: string;
  isAdmin: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export type AuthEvent = "signedIn" | "signedOut";

/**
 * Contrato común de autenticación. El resto de la app (AuthContext, acciones,
 * rutas) solo habla con esta interfaz y no sabe si por detrás hay Cognito o el
 * backend propio.
 */
export interface AuthProvider {
  readonly mode: AuthMode;

  /** Se llama una vez al arrancar la app (antes del primer render). */
  init(): void;

  /** Usuario de la sesión actual, o null si no hay sesión válida. */
  getUser(): Promise<AuthUser | null>;

  /** JWT para el header Authorization (undefined si no hay sesión). */
  getToken(): Promise<string | undefined>;

  /**
   * local:   hace POST /api-v1/login y guarda el token.
   * cognito: redirige al Hosted UI (ignora las credenciales).
   */
  signIn(credentials?: LoginCredentials): Promise<void>;

  /**
   * local:   hace POST /api-v1/register (no inicia sesión por sí solo).
   * cognito: redirige al Hosted UI, que trae su propio "Sign up".
   */
  signUp(data: RegisterData): Promise<void>;

  signOut(): Promise<void>;

  /** Notifica cambios de sesión. Devuelve la función para desuscribirse. */
  subscribe(listener: (event: AuthEvent) => void): () => void;

  /** Instante (ms epoch) en que caduca la sesión actual, si se conoce. */
  getExpiresAt?(): number | null;
}
