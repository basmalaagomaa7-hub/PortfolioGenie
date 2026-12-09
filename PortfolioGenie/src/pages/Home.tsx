import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  { title: "Create an account", text: "Sign up once and your work stays saved on this device." },
  { title: "Fill in your profile", text: "Add your education, skills, projects, and experience." },
  { title: "Choose a template", text: "Pick a layout that fits you. It adapts to phones and laptops." },
  { title: "Preview and share", text: "Let AI improve your bio, then preview the finished page." },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <h1>Your work, <br />ready to share.</h1>
          <p>
            Fill in who you are, pick a template, and let AI polish your bio and
            project descriptions. You get a portfolio page you can send to anyone.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to="/profile" className="btn btn-primary btn-lg">Continue your portfolio</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">Get started</Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Log in</Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-demo" aria-hidden="true">
          <div className="demo-window">
            <div className="demo-bar"><i /><i /><i /></div>
            <div className="demo-body">
              <div className="demo-avatar">NA</div>
              <div className="demo-name">Nour Ahmed</div>
              <div className="demo-role">Frontend developer</div>
              <div className="demo-lines">
                <span style={{ width: "92%" }} />
                <span style={{ width: "78%" }} />
                <span style={{ width: "64%" }} />
              </div>
              <div className="demo-tags"><b>React</b><b>CSS</b><b>Node</b></div>
            </div>
          </div>
        </div>
      </section>

      <section className="steps">
        <h2>From blank page to portfolio in four steps</h2>
        <ol>
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="footer">Folio — a team project built with React.</footer>
    </main>
  );
}
