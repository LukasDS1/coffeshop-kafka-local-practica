import { useState, type FormEvent } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { alertSuccess } from "../../helpers/alerts";
import "./AuthPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

export const RegisterPage = () => {
  const { register } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): string | null => {
    if (!username.trim()) return "Ingresa un nombre de usuario";
    if (!EMAIL_REGEX.test(email.trim())) return "Ingresa un correo electrónico válido";
    if (password.length < MIN_PASSWORD) return `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`;
    if (password !== confirm) return "Las contraseñas no coinciden";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      // Crea la cuenta y deja la sesión iniciada (ver AuthContext.register).
      await register({ username: username.trim(), email: email.trim(), password });
      // Con la sesión iniciada, PublicOnly (AppRoutes) ya nos llevó al inicio.
      await alertSuccess("¡Cuenta creada!", "Ya iniciaste sesión.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el registro");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <img src="/Bean-Logo-removebg-preview.png" alt="Golden Bean" />
          <h1 className="auth-title">Crear cuenta</h1>
          <p className="auth-subtitle">Únete a Golden Bean</p>
        </div>

        <Form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="auth-error" role="alert">{error}</p>}

          <Form.Group className="mb-3" controlId="register-username">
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

          <Form.Group className="mb-3" controlId="register-email">
            <Form.Label>Correo electrónico</Form.Label>
            <Form.Control
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="register-password">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              autoComplete="new-password"
              placeholder={`Mínimo ${MIN_PASSWORD} caracteres`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="register-confirm">
            <Form.Label>Repite la contraseña</Form.Label>
            <Form.Control
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={submitting}
            />
          </Form.Group>

          <Button type="submit" variant="warning" className="auth-submit" disabled={submitting}>
            {submitting ? (
              <><Spinner as="span" animation="border" size="sm" className="me-2" />Creando cuenta...</>
            ) : (
              "Registrarme"
            )}
          </Button>
        </Form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
};
