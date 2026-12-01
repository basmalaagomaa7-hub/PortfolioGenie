import { useNavigate } from "react-router-dom";
import ProfileForm from "../components/ProfileForm";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = user ? `folio_profile_${user.id}` : "";
  let savedProfile = null;

  if (storageKey) {
    try {
      const saved = localStorage.getItem(storageKey);
      savedProfile = saved ? JSON.parse(saved) : null;
    } catch {
      savedProfile = null;
    }
  }

  function saveProfile(data: object) {
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(data));
    }
    navigate("/templates");
  }

  return (
    <main className="page profile-page">
      <h1>Your profile</h1>
      <p className="muted">Add your information to build your portfolio.</p>
      <ProfileForm
        initialValue={savedProfile}
        onSave={saveProfile}
        onCancel={() => navigate("/")}
      />
    </main>
  );
}
