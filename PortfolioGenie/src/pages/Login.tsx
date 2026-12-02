import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { getErrorMessage } from "../utils/errors";
import { validateEmail } from "../utils/validation";

type Field = "email" | "password";
interface LocationState { from?: string }

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from;
  const redirectTo = from || "/profile";

  const [form, setForm] = useState<Record<Field, string>>({ email: "", password: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={redirectTo} replace />;

  const errors: Record<Field, string> = {
    email: validateEmail(form.email),
    password: form.password ? "" : "Enter your password.",
  };
  const shown = (key: Field) => (touched[key] ? errors[key] : "");
  const set = (key: Field) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const blur = (key: Field) => () => setTouched((t) => ({ ...t, [key]: true }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.values(errors).some(Boolean)) return;

    setBusy(true);
    setSubmitError("");
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Welcome back</h1>
        <p className="auth-sub">Log in to continue editing your portfolio.</p>

        {from && <p className="notice">Log in to open that page.</p>}

        <form onSubmit={handleSubmit} noValidate>
          <FormField id="email" label="Email" type="email" value={form.email} onChange={set("email")} onBlur={blur("email")} error={shown("email")} autoComplete="email" />
          <FormField id="password" label="Password" type="password" value={form.password} onChange={set("password")} onBlur={blur("password")} error={shown("password")} autoComplete="current-password" />

          {submitError && <p className="form-error" role="alert">{submitError}</p>}

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
