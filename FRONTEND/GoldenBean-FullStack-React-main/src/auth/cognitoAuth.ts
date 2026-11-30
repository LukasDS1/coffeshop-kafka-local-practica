// Autenticación contra AWS Cognito (Hosted UI). Es el mismo comportamiento que
// tenía antes AuthContext/main.tsx, solo movido a su propio módulo.
import { Amplify } from "aws-amplify";
import {
  signInWithRedirect,
  signOut as amplifySignOut,
  getCurrentUser,
  fetchAuthSession,
} from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import type { AuthProvider, AuthUser } from "./types";

const ADMIN_GROUP = "ADMIN";

export const cognitoAuth: AuthProvider = {
  mode: "cognito",

  init() {
    Amplify.configure({
      Auth: {
        Cognito: {
          userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
          userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
          loginWith: {
            // Login y registro se delegan por completo al Hosted UI de Cognito.
            oauth: {
              domain: import.meta.env.VITE_COGNITO_DOMAIN,
              scopes: ["email", "openid", "phone"],
              redirectSignIn: [import.meta.env.VITE_COGNITO_REDIRECT_SIGN_IN],
              redirectSignOut: [import.meta.env.VITE_COGNITO_REDIRECT_SIGN_OUT],
              responseType: "code",
            },
          },
        },
      },
    });
  },

  async getUser(): Promise<AuthUser | null> {
    try {
      const current = await getCurrentUser();
      const session = await fetchAuthSession();
      const payload = session.tokens?.idToken?.payload;

      const groups = (payload?.["cognito:groups"] as string[] | undefined) ?? [];
      const email = (payload?.email as string | undefined) ?? current.username;

      return {
        username: current.username,
        email,
        isAdmin: groups.includes(ADMIN_GROUP),
      };
    } catch {
      return null;
    }
  },

  async getToken() {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.idToken?.toString();
    } catch {
      return undefined;
    }
  },

  async signIn() {
    await signInWithRedirect();
  },

  async signUp() {
    // El Hosted UI de Cognito incluye el enlace "Sign up".
    await signInWithRedirect();
  },

  async signOut() {
    await amplifySignOut();
  },

  subscribe(listener) {
    return Hub.listen("auth", ({ payload }) => {
      switch (payload.event) {
        case "signInWithRedirect":
          listener("signedIn");
          break;
        case "signInWithRedirect_failure":
        case "signedOut":
          listener("signedOut");
          break;
      }
    });
  },
};
