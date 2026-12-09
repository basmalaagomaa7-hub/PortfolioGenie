import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import TemplatePreview from "../templates/TemplatePreview";

export default function Preview() {
  const { user } = useAuth();

  let portfolioData = null;
  let selectedTemplate = "modern";

  if (user) {
    try {
      const savedProfile = localStorage.getItem(`folio_profile_${user.id}`);
      portfolioData = savedProfile ? JSON.parse(savedProfile) : null;
      selectedTemplate = localStorage.getItem(`folio_template_${user.id}`) || "modern";
    } catch {
      portfolioData = null;
    }
  }

  return (
    <main className="page preview-page">
      <div className="preview-heading">
        <div>
          <h1>Portfolio preview</h1>
          <p className="muted">This is how your portfolio will look.</p>
        </div>
        <div className="page-actions">
          <Link className="btn btn-ghost" to="/templates">Change template</Link>
          <Link className="btn btn-primary" to="/profile">Edit information</Link>
        </div>
      </div>
      {portfolioData ? (
        <div className="portfolio-preview">
          <TemplatePreview templateId={selectedTemplate} data={portfolioData} />
        </div>
      ) : (
        <section className="panel">
          <p>You haven't added your profile information yet.</p>
          <Link className="btn btn-primary" to="/profile">Create profile</Link>
        </section>
      )}
    </main>
  );
}
