import { useAuth } from "../context/AuthContext";

interface PlaceholderProps { title: string; owner: string }

/** Temporary page. Each member replaces it with their real component in App.tsx. */
export default function Placeholder({ title, owner }: PlaceholderProps) {
  const { user } = useAuth();
  return (
    <main className="page">
      <h1>{title}</h1>
      <p className="muted">
        Hi {user?.name}. This page is built by {owner}. Replace this placeholder in{" "}
        <code>src/App.tsx</code> with the real component.
      </p>
    </main>
  );
}
