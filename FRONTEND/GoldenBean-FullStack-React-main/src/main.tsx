import React from 'react'
import ReactDOM from 'react-dom/client'
import { AppRoutes } from './routes/AppRoutes'
import { Footer } from "./pages/sharedComponents/Footer";
import '../index.css'
import { AuthProvider } from './context/AuthContext';
import { authProvider } from './auth';

// Configura el proveedor activo: Amplify/Cognito en modo "cognito",
// nada en modo "local" (ver VITE_AUTH_MODE en .env.development / .env.production).
authProvider.init();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <AppRoutes />
      <Footer />
    </AuthProvider>
  </React.StrictMode>
)
