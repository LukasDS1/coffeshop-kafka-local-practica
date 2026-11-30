import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthMode } from "../config/api";
import {
  authProvider,
  type AuthUser,
  type LoginCredentials,
  type RegisterData,
} from "../auth";

export type { AuthUser } from "../auth";

interface AuthContextProps {
  user: AuthUser | null;
  loading: boolean;
  /** "local" = formularios propios + backend; "cognito" = Hosted UI de AWS. */
  mode: AuthMode;
  /**
   * local:   inicia sesión con usuario/contraseña contra el backend.
   * cognito: redirige al Hosted UI (no necesita credenciales).
   */
  login: (credentials?: LoginCredentials) => Promise<void>;
  /** Crea la cuenta y, en modo local, inicia sesión automáticamente. */
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  isSigningOut: boolean;
}

const AuthContext = createContext<AuthContextProps>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const refreshUser = useCallback(async () => {
    setUser(await authProvider.getUser());
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));

    return authProvider.subscribe((event) => {
      if (event === "signedIn") refreshUser();
      else setUser(null);
    });
  }, [refreshUser]);

  // Si el token tiene caducidad conocida (modo local), al vencer se revalida la
  // sesión y el guard de rutas manda de nuevo a /login.
  useEffect(() => {
    if (!user) return;
    const expiresAt = authProvider.getExpiresAt?.();
    if (!expiresAt) return;

    const MAX_TIMEOUT = 2_147_000_000; // límite de setTimeout (~24,8 días)
    const delay = Math.min(Math.max(expiresAt - Date.now(), 0) + 500, MAX_TIMEOUT);
    const id = setTimeout(() => {
      refreshUser();
    }, delay);

    return () => clearTimeout(id);
  }, [user, refreshUser]);

  const login = useCallback(
    async (credentials?: LoginCredentials) => {
      await authProvider.signIn(credentials);
      // En Cognito la línea anterior redirige y nunca llega acá; en local sí.
      await refreshUser();
    },
    [refreshUser]
  );

  const register = useCallback(
    async (data: RegisterData) => {
      await authProvider.signUp(data);
      if (authProvider.mode === "local") {
        await authProvider.signIn({ username: data.username, password: data.password });
        await refreshUser();
      }
    },
    [refreshUser]
  );

  const logout = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await authProvider.signOut();
      if (authProvider.mode === "local") {
        // En local no hay redirección externa: se limpia el estado acá y el
        // guard de rutas manda a /login.
        setUser(null);
        setIsSigningOut(false);
      }
      // En Cognito, signOut redirige a la página de logout del Hosted UI.
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
      setIsSigningOut(false);
      throw err;
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, mode: authProvider.mode, login, register, logout, isSigningOut }),
    [user, loading, login, register, logout, isSigningOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
