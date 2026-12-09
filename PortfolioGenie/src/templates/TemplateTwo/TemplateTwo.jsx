// ============================================================
// TemplateTwo - "Minimal" portfolio
// Layout: one simple centered column. Focus on text and spacing.
//
// PROPS:  data  -> the portfolioData object from Member 2
// USAGE:  <TemplateTwo data={portfolioData} />
// ============================================================
import "./TemplateTwo.css";
import {
  getSafeData,
  getContactLinks,
  getDateRange,
  makeLink,
} from "../shared/helpers";

function TemplateTwo({ data }) {
  // Make a safe copy of the data (no undefined, real arrays).
  const info = getSafeData(data);
  const contactLinks = getContactLinks(info.contact);

  return (
    <div className="t2">
      <div className="t2-page">
        {/* ---------- Name, title, and contact links ---------- */}
        <header className="t2-header">
          <h1>{info.name || "Your Name"}</h1>
          {info.professionalTitle && <p className="t2-title">{info.professionalTitle}</p>}

          {contactLinks.length > 0 && (
            <p className="t2-contact">
              {contactLinks.map(function (link) {
                return (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                );
              })}
            </p>
          )}
        </header>

        {/* ---------- About ---------- */}
        {info.bio && (
          <section className="t2-section">
            <h2>About</h2>
            <p>{info.bio}</p>
          </section>
        )}

        {/* ---------- Skills: one plain line of text ---------- */}
        {info.skills.length > 0 && (
          <section className="t2-section">
            <h2>Skills</h2>
            <p>{info.skills.join(", ")}</p>
          </section>
        )}

        {/* ---------- Projects ---------- */}
        {info.projects.length > 0 && (
          <section className="t2-section">
            <h2>Projects</h2>
            {info.projects.map(function (project, index) {
              return (
                <div key={index} className="t2-item">
                  <h3>{project.title || "Untitled project"}</h3>
                  {project.description && <p>{project.description}</p>}

                  {project.technologies && project.technologies.length > 0 && (
                    <p className="t2-small">{project.technologies.join(", ")}</p>
                  )}

                  {makeLink(project.link) && (
                    <a
                      className="t2-small"
                      href={makeLink(project.link)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View project
                    </a>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* ---------- Experience ---------- */}
        {info.experience.length > 0 && (
          <section className="t2-section">
            <h2>Experience</h2>
            {info.experience.map(function (job, index) {
              return (
                <div key={index} className="t2-item">
                  <h3>{job.role}</h3>
                  {job.organization && <p className="t2-small">{job.organization}</p>}
                  {job.description && <p>{job.description}</p>}
                </div>
              );
            })}
          </section>
        )}

        {/* ---------- Education ---------- */}
        {info.education.length > 0 && (
          <section className="t2-section">
            <h2>Education</h2>
            {info.education.map(function (school, index) {
              return (
                <div key={index} className="t2-item">
                  <h3>{school.institution}</h3>
                  {school.degree && <p>{school.degree}</p>}
                  <p className="t2-small">
                    {getDateRange(school.startDate, school.endDate)}
                  </p>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}

export default TemplateTwo;
