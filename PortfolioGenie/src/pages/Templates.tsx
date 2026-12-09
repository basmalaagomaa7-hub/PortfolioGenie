import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import TemplateSelector from "../components/TemplateSelector/TemplateSelector";

export default function Templates() {
  const { user } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState(() => {
    if (!user) return "modern";
    return localStorage.getItem(`folio_template_${user.id}`) || "modern";
  });

  function chooseTemplate(template: string) {
    setSelectedTemplate(template);
    if (user) localStorage.setItem(`folio_template_${user.id}`, template);
  }

  let hasProfile = false;
  if (user) {
    try {
      hasProfile = Boolean(localStorage.getItem(`folio_profile_${user.id}`));
    } catch {
      hasProfile = false;
    }
  }

  return (
    <main className="page templates-page">
      <h1>Choose your template</h1>
      <p className="muted">Choose the design you like. You can change it later.</p>
      {hasProfile ? (
        <>
          <TemplateSelector selectedTemplate={selectedTemplate} onSelectTemplate={chooseTemplate} />
          <div className="page-actions">
            <Link className="btn btn-primary" to="/preview">Continue to preview</Link>
            <Link className="btn btn-ghost" to="/profile">Edit profile</Link>
          </div>
        </>
      ) : (
        <section className="panel">
          <p>You need to add your profile information first.</p>
          <Link className="btn btn-primary" to="/profile">Create profile</Link>
        </section>
      )}
    </main>
  );
}
