// ============================================================
// TemplateOne - "Modern" portfolio
// Layout: dark header with navigation, then light cards.
//
// PROPS:  data  -> the portfolioData object from Member 2
// USAGE:  <TemplateOne data={portfolioData} />
// ============================================================
import "./TemplateOne.css";
import {
  getSafeData,
  getContactLinks,
  getDateRange,
  makeLink,
  scrollToSection,
} from "../shared/helpers";

function TemplateOne({ data }) {
  // Step 1: make a safe copy so missing data cannot crash the page.
  const info = getSafeData(data);

  // Step 2: prepare the contact links (only the filled ones).
  const contactLinks = getContactLinks(info.contact);

  return (
    <div className="t1">
      {/* ---------- Header: name, title, and navigation ---------- */}
      <header className="t1-header">
        <nav className="t1-nav">
          {/* Each button only appears if its section has content */}
          {info.bio && (
            <button onClick={() => scrollToSection("t1-about")}>About</button>
          )}
          {info.skills.length > 0 && (
            <button onClick={() => scrollToSection("t1-skills")}>Skills</button>
          )}
          {info.projects.length > 0 && (
            <button onClick={() => scrollToSection("t1-projects")}>Projects</button>
          )}
          {info.experience.length > 0 && (
            <button onClick={() => scrollToSection("t1-experience")}>Experience</button>
          )}
          {info.education.length > 0 && (
            <button onClick={() => scrollToSection("t1-education")}>Education</button>
          )}
          {contactLinks.length > 0 && (
            <button onClick={() => scrollToSection("t1-contact")}>Contact</button>
          )}
        </nav>

        <div className="t1-hero">
          <h1>{info.name || "Your Name"}</h1>
          {info.professionalTitle && <p className="t1-title">{info.professionalTitle}</p>}
        </div>
      </header>

      <main className="t1-main">
        {/* ---------- About ---------- */}
        {info.bio && (
          <section id="t1-about" className="t1-section">
            <h2>About me</h2>
            <p className="t1-bio">{info.bio}</p>
          </section>
        )}

        {/* ---------- Skills: small "chips" ---------- */}
        {info.skills.length > 0 && (
          <section id="t1-skills" className="t1-section">
            <h2>Skills</h2>
            <div className="t1-chips">
              {info.skills.map(function (skill, index) {
                return (
                  <span key={index} className="t1-chip">
                    {skill}
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------- Projects: grid of cards ---------- */}
        {info.projects.length > 0 && (
          <section id="t1-projects" className="t1-section">
            <h2>Projects</h2>
            <div className="t1-grid">
              {info.projects.map(function (project, index) {
                return (
                  <article key={index} className="t1-card">
                    <h3>{project.title || "Untitled project"}</h3>
                    {project.description && <p>{project.description}</p>}

                    {/* technologies is an array of strings */}
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="t1-chips">
                        {project.technologies.map(function (tech, techIndex) {
                          return (
                            <span key={techIndex} className="t1-chip t1-chip-small">
                              {tech}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {makeLink(project.link) && (
                      <a
                        className="t1-card-link"
                        href={makeLink(project.link)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View project
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------- Experience ---------- */}
        {info.experience.length > 0 && (
          <section id="t1-experience" className="t1-section">
            <h2>Experience</h2>
            <div className="t1-grid">
              {info.experience.map(function (job, index) {
                return (
                  <article key={index} className="t1-card">
                    <h3>{job.role}</h3>
                    {job.organization && <p className="t1-muted">{job.organization}</p>}
                    {job.description && <p>{job.description}</p>}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------- Education ---------- */}
        {info.education.length > 0 && (
          <section id="t1-education" className="t1-section">
            <h2>Education</h2>
            <div className="t1-grid">
              {info.education.map(function (school, index) {
                return (
                  <article key={index} className="t1-card">
                    <h3>{school.institution}</h3>
                    {school.degree && <p>{school.degree}</p>}
                    <p className="t1-muted">
                      {getDateRange(school.startDate, school.endDate)}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------- Contact ---------- */}
        {contactLinks.length > 0 && (
          <section id="t1-contact" className="t1-section">
            <h2>Contact</h2>
            <div className="t1-buttons">
              {contactLinks.map(function (link) {
                return (
                  <a
                    key={link.label}
                    className="t1-button"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default TemplateOne;
