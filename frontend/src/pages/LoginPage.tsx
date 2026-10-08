import AuthLayout from "../components/AuthLayout";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ErrorMessage } from "../components/Feedback";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/projects" replace />;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try { await login(String(data.get("email")), String(data.get("password"))); navigate("/projects"); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <AuthLayout><h1>Welcome back</h1><p className="muted">Sign in to Issue Tracker.</p>
    <form onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <ErrorMessage message={error} /><button className="primary" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
    </form><p>New here? <Link to="/register">Create an account</Link></p>
  </AuthLayout>;
}
