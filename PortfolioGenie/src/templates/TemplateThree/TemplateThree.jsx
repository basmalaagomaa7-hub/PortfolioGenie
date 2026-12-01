// ============================================================
// TemplateThree - "Creative" portfolio
// Layout: colored sidebar on the left (profile, skills, contact)
//         and the main content on the right (about, projects,
//         experience and education as timelines).
//         On phones the sidebar moves to the top.
//
// PROPS:  data  -> the portfolioData object from Member 2
// USAGE:  <TemplateThree data={portfolioData} />
// ============================================================
import "./TemplateThree.css";
import {
  getSafeData,
  getContactLinks,
  getDateRange,
  getInitials,
  makeLink,
} from "../shared/helpers";

function TemplateThree({ data }) {
  // Make a safe copy of the data (no undefined, real arrays).
  const info = getSafeData(data);
  const contactLinks = getContactLinks(info.contact);

  return (
    <div className="t3">
      {/* ================= LEFT SIDE: sidebar ================= */}
      <aside className="t3-sidebar">
        {/* Circle with the person's initials (no image needed) */}
        {info.name && <div className="t3-avatar">{getInitials(info.name)}</div>}

        <h1>{info.name || "Your Name"}</h1>
        {info.professionalTitle && <p className="t3-title">{info.professionalTitle}</p>}

        {info.skills.length > 0 && (
          <div className="t3-side-block">
            <h2>Skills</h2>
            <div className="t3-tags">
              {info.skills.map(function (skill, index) {
                return (
                  <span key={index} className="t3-tag">
                    {skill}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {contactLinks.length > 0 && (
          <div className="t3-side-block">
            <h2>Contact</h2>
            <ul className="t3-contact-list">
              {contactLinks.map(function (link) {
                return (
                  <li key={link.label}>
                    <a href={link.href} target="_blank" rel="noreferrer">
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>

      {/* ================= RIGHT SIDE: main content ================= */}
      <main className="t3-main">
        {info.bio && (
          <section className="t3-section">
            <h2>Hello!</h2>
            <p className="t3-bio">{info.bio}</p>
          </section>
        )}

        {info.projects.length > 0 && (
          <section className="t3-section">
            <h2>Projects</h2>
            {info.projects.map(function (project, index) {
              return (
                <article key={index} className="t3-project">
                  <h3>{project.title || "Untitled project"}</h3>
                  {project.description && <p>{project.description}</p>}

                  {project.technologies && project.technologies.length > 0 && (
                    <p className="t3-tech">{project.technologies.join(" / ")}</p>
                  )}

                  {makeLink(project.link) && (
                    <a
                      className="t3-link"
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
          </section>
        )}

        {/* Experience: timeline (a vertical line with dots) */}
        {info.experience.length > 0 && (
          <section className="t3-section">
            <h2>Experience</h2>
            <div className="t3-timeline">
              {info.experience.map(function (job, index) {
                return (
                  <div key={index} className="t3-timeline-item">
                    <h3>{job.role}</h3>
                    {job.organization && <p className="t3-muted">{job.organization}</p>}
                    {job.description && <p>{job.description}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Education: same timeline style */}
        {info.education.length > 0 && (
          <section className="t3-section">
            <h2>Education</h2>
            <div className="t3-timeline">
              {info.education.map(function (school, index) {
                return (
                  <div key={index} className="t3-timeline-item">
                    <h3>{school.institution}</h3>
                    {school.degree && <p>{school.degree}</p>}
                    <p className="t3-muted">
                      {getDateRange(school.startDate, school.endDate)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default TemplateThree;
