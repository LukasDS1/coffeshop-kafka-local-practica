// Única fuente de verdad para la configuración de entorno del frontend.
//
// Hay dos modos de autenticación, que se eligen con VITE_AUTH_MODE:
//
//   "local"   -> login y registro con formularios propios que llaman al backend
//                (login-service :8083 y register-service :8082, vía JWT propio).
//                Es el modo de `npm run dev` (ver .env.development).
//
//   "cognito" -> login y registro delegados al Hosted UI de AWS Cognito.
//                Es el modo de `npm run build` / Amplify (ver .env.production).
//
// Si VITE_AUTH_MODE no está definida se infiere: con VITE_COGNITO_USER_POOL_ID
// presente se asume "cognito" (así los builds de Amplify que ya existían siguen
// funcionando), y si no, "local".

export type AuthMode = "local" | "cognito";



const rawMode = String(import.meta.env.VITE_AUTH_MODE ?? "").trim().toLowerCase();

export const AUTH_MODE: AuthMode =
  rawMode === "local" || rawMode === "cognito"
    ? rawMode
    : import.meta.env.VITE_COGNITO_USER_POOL_ID
      ? "cognito"
      : "local";

// URL base del backend.
//  - AWS:   la URL del API Gateway (https://xxxx.execute-api.us-east-1.amazonaws.com)
//  - Local: vacía. Las llamadas salen como "/api-v1/..." al mismo origen del dev
//           server de Vite, y vite.config.ts las reparte entre los 4 microservicios
//           (hace de API Gateway local, así el flujo es el mismo que en AWS).
export const API_URL = import.meta.env.VITE_API_URL;
export const COFFEE_API_URL = import.meta.env.VITE_COFFEE_API_URL || API_URL;
export const REGISTER_API_URL = import.meta.env.VITE_REGISTER_API_URL || API_URL;
export const LOGIN_API_URL = import.meta.env.VITE_LOGIN_API_URL || API_URL;
export const PAY_API_URL = import.meta.env.VITE_PAY_API_URL || API_URL;

if (import.meta.env.DEV && AUTH_MODE === "cognito" && !API_URL) {
  console.warn("VITE_API_URL no está definida con VITE_AUTH_MODE=cognito. Revisa tu .env.");
}
