import { AUTH_MODE } from "../config/api";
import { cognitoAuth } from "./cognitoAuth";
import { localAuth } from "./localAuth";
import type { AuthProvider } from "./types";

// Proveedor activo según VITE_AUTH_MODE (ver src/config/api.ts).
export const authProvider: AuthProvider = AUTH_MODE === "cognito" ? cognitoAuth : localAuth;

export type {
  AuthUser,
  AuthEvent,
  AuthProvider,
  LoginCredentials,
  RegisterData,
} from "./types";
