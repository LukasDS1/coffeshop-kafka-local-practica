import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HomePage } from "../pages/homePage.pages";
import { CoffeApp } from "../CoffeApp";
import { BlogsPage } from "../pages/BlogsPage.pages";
import { AboutPage } from "../pages/AboutPage.pages";
import { useAuth } from "../context/AuthContext";
import { useEffect, type ReactElement } from "react";
import { AdminPanel } from "../pages/AdminPanelPage";
import { CafeDetailComponent } from "../pages/coffeDetailComponents/coffeDetail";
import { LoginPage } from "../pages/authPages/LoginPage";
import { RegisterPage } from "../pages/authPages/RegisterPage";


// Toda la app exige sesión.
//  - Modo "cognito": si no hay sesión se redirige al Hosted UI de AWS.
//  - Modo "local":   si no hay sesión se manda a /login (formulario propio).
const RequireAuth = ({ children }: { children: ReactElement }) => {
  const { user, loading, login, isSigningOut, mode } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (mode === "cognito" && !loading && !user && !isSigningOut) {
      login();
    }
  }, [mode, loading, user, isSigningOut, login]);

  if (loading) return null;
  if (user) return children;

  if (mode === "local") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return null;
};

// /login y /register solo existen en modo local. Si ya hay sesión, no tiene
// sentido mostrarlos. En modo cognito se ignoran y se vuelve al inicio.
const PublicOnly = ({ children }: { children: ReactElement }) => {
  const { user, loading, mode } = useAuth();
  const location = useLocation();
  // Si RequireAuth nos mandó a /login desde otra página, volvemos a ella al iniciar sesión.
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";

  if (mode !== "local") return <Navigate to="/" replace />;
  if (loading) return null;
  if (user) return <Navigate to={from} replace />;

  return children;
};

const AdminRoute = ({ children }: { children: ReactElement }) => {
  const { user } = useAuth();

  if (!user?.isAdmin) return <Navigate to="/" replace />;

  return children;
}; 

const ProtectedRoutes = () => (
  <Routes>

    <Route path="/" element={<HomePage />} />

    <Route path="/catalogo" element={<CoffeApp />} />

    <Route path="/blogs" element={<BlogsPage />} />

    <Route path="/about" element={<AboutPage />} />

    {/* Admin: requiere además el rol/grupo ADMIN */}
    <Route
      path="/admin"
      element={
        <AdminRoute>
          <AdminPanel />
        </AdminRoute>
      }
    />

    {/* Detalles café */}
    <Route path="/cafe/:id" element={<CafeDetailComponent />} />

    <Route path="/index.html" element={<Navigate to="/" replace />} />
    {/* 404 */}
    <Route
      path="*"
      element={<div className="text-white p-5">Página no encontrada (404)</div>}
    />
  </Routes>
);

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas (solo modo local) */}
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />

        {/* Todo lo demás requiere sesión */}
        <Route
          path="/*"
          element={
            <RequireAuth>
              <ProtectedRoutes />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};
