import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import { getErrorMessage } from "../utils/errors";
import { validateName, validatePassword, validateConfirm } from "../utils/validation";

interface Message { type: "ok" | "error" | ""; text: string }
type PwField = "current" | "next" | "confirm";

export default function Account() {
  const { user, updateUser, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? "");
  const [nameMsg, setNameMsg] = useState<Message>({ type: "", text: "" });

  const [pw, setPw] = useState<Record<PwField, string>>({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<Partial<Record<PwField, string>>>({});
  const [pwMsg, setPwMsg] = useState<Message>({ type: "", text: "" });

  if (!user) return null; // ProtectedRoute already guards this page.

  async function saveName(e: FormEvent) {
    e.preventDefault();
    const error = validateName(name);
    if (error) return setNameMsg({ type: "error", text: error });
    try {
      await updateUser({ name });
      setNameMsg({ type: "ok", text: "Name saved." });
    } catch (err) {
      setNameMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    const errs: Record<PwField, string> = {
      current: pw.current ? "" : "Enter your current password.",
      next: validatePassword(pw.next),
      confirm: validateConfirm(pw.next, pw.confirm),
    };
    setPwErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    try {
      await updateUser({ currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: "", next: "", confirm: "" });
      setPwMsg({ type: "ok", text: "Password changed." });
    } catch (err) {
      setPwMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  function handleDelete() {
    if (window.confirm("Delete your account? This can't be undone.")) {
      deleteAccount();
      navigate("/");
    }
  }

  const setP = (key: PwField) => (e: ChangeEvent<HTMLInputElement>) =>
    setPw((p) => ({ ...p, [key]: e.target.value }));

  return (
    <main className="page">
      <h1>Account</h1>
      <p className="muted">Signed in as {user.email}</p>

      <section className="panel">
        <h2>Your name</h2>
        <form onSubmit={saveName} noValidate>
          <FormField id="acc-name" label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          {nameMsg.text && <p className={nameMsg.type === "ok" ? "form-ok" : "form-error"} role="status">{nameMsg.text}</p>}
          <button className="btn btn-primary">Save name</button>
        </form>
      </section>

      <section className="panel">
        <h2>Change password</h2>
        <form onSubmit={savePassword} noValidate>
          <FormField id="pw-current" label="Current password" type="password" value={pw.current} onChange={setP("current")} error={pwErrors.current} autoComplete="current-password" />
          <FormField id="pw-next" label="New password" type="password" value={pw.next} onChange={setP("next")} error={pwErrors.next} autoComplete="new-password" />
          <FormField id="pw-confirm" label="Confirm new password" type="password" value={pw.confirm} onChange={setP("confirm")} error={pwErrors.confirm} autoComplete="new-password" />
          {pwMsg.text && <p className={pwMsg.type === "ok" ? "form-ok" : "form-error"} role="status">{pwMsg.text}</p>}
          <button className="btn btn-primary">Change password</button>
        </form>
      </section>

      <section className="panel danger">
        <h2>Delete account</h2>
        <p className="muted">This removes your account from this device.</p>
        <button className="btn btn-danger" onClick={handleDelete}>Delete my account</button>
      </section>
    </main>
  );
}
