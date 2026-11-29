import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { getErrorMessage } from "../utils/errors";
import { validateName, validateEmail, validatePassword, validateConfirm } from "../utils/validation";

type Field = "name" | "email" | "password" | "confirm";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<Record<Field, string>>({ name: "", email: "", password: "", confirm: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/profile" replace />;

  const errors: Record<Field, string> = {
    name: validateName(form.name),
    email: validateEmail(form.email),
    password: validatePassword(form.password),
    confirm: validateConfirm(form.password, form.confirm),
  };
  const shown = (key: Field) => (touched[key] ? errors[key] : "");
  const set = (key: Field) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const blur = (key: Field) => () => setTouched((t) => ({ ...t, [key]: true }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (Object.values(errors).some(Boolean)) return;

    setBusy(true);
    setSubmitError("");
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/profile", { replace: true });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Create your account</h1>
        <p className="auth-sub">Start building a portfolio you can share in minutes.</p>

        <form onSubmit={handleSubmit} noValidate>
          <FormField id="name" label="Full name" value={form.name} onChange={set("name")} onBlur={blur("name")} error={shown("name")} autoComplete="name" />
          <FormField id="email" label="Email" type="email" value={form.email} onChange={set("email")} onBlur={blur("email")} error={shown("email")} autoComplete="email" />
          <FormField id="password" label="Password" type="password" value={form.password} onChange={set("password")} onBlur={blur("password")} error={shown("password")} autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
          <FormField id="confirm" label="Confirm password" type="password" value={form.confirm} onChange={set("confirm")} onBlur={blur("confirm")} error={shown("confirm")} autoComplete="new-password" />

          {submitError && <p className="form-error" role="alert">{submitError}</p>}

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  );
}
