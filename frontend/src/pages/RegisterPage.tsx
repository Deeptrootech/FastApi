import AuthLayout from "../components/AuthLayout";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAuth } from "../auth/AuthContext";
import { ErrorMessage } from "../components/Feedback";

export default function RegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/projects" replace />;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError("");
    try {
      await authApi.register(String(data.get("name")), String(data.get("email")), String(data.get("password")));
      navigate("/login");
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }
  return <AuthLayout><h1>Create an account</h1>
    <p className="muted">Register, then sign in to start your first project.</p>
    <form onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={100} required /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required /></label>
      <ErrorMessage message={error} /><button className="primary" disabled={busy}>{busy ? "Creating…" : "Register"}</button>
    </form><p>Already registered? <Link to="/login">Login</Link></p>
  </AuthLayout>;
}
