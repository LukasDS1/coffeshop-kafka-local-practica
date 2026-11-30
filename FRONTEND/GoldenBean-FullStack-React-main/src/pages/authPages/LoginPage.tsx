import { useState, type FormEvent } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AuthPage.css";

export const LoginPage = () => {
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!username.trim() || !password) {
      setError("Ingresa tu usuario y contraseña");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      // Al iniciar sesión, PublicOnly (AppRoutes) redirige a la página que el usuario quería.
      await login({ username: username.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/Bean-Logo-removebg-preview.png" alt="Golden Bean" />
          <h1 className="auth-title">Iniciar sesión</h1>
          <p className="auth-subtitle">Bienvenido de vuelta a Golden Bean</p>
        </div>

        <Form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="auth-error" role="alert">{error}</p>}

          <Form.Group className="mb-3" controlId="login-username">
            <Form.Label>Usuario</Form.Label>
            <Form.Control
              type="text"
              autoComplete="username"
              autoFocus
              placeholder="tu_usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={submitting}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="login-password">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
          </Form.Group>

          <Button type="submit" variant="warning" className="auth-submit" disabled={submitting}>
            {submitting ? (
              <><Spinner as="span" animation="border" size="sm" className="me-2" />Ingresando...</>
            ) : (
              "Ingresar"
            )}
          </Button>
        </Form>

        <p className="auth-switch">
          ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
        </p>
      </div>
    </div>
  );
};
