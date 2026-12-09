import { useState } from "react";
import AiSuggestion from "./AiSuggestion";
import { useAI } from "../hooks/useAI";
import { extractCv, improveProjectDescription, suggestAboutMe } from "../services/aiService";
import { fetchGithubSummary } from "../services/githubService";
import "./ProfileForm.css";

// Empty items. We copy one of these when the user clicks an "Add" button.
const emptyEducation = { institution: "", degree: "", startDate: "", endDate: "" };
const emptyProject = { title: "", description: "", technologiesText: "", link: "" };
const emptyExperience = { role: "", organization: "", description: "" };

const stepTitles = [
  "Personal information",
  "Education and skills",
  "Projects and experience",
  "About me and contact",
];

// "React, CSS, Git" becomes ["React", "CSS", "Git"]
function textToList(text) {
  const parts = text.split(",");
  const list = [];
  for (let i = 0; i < parts.length; i++) {
    const item = parts[i].trim();
    if (item !== "") {
      list.push(item);
    }
  }
  return list;
}

// ["React", "CSS"] becomes "React, CSS"
function listToText(list) {
  if (!list) {
    return "";
  }
  return list.join(", ");
}

// Makes the starting data for the form.
// If initialValue is given (editing an old profile) we fill the form with it.
function makeStartingForm(initialValue) {
  const old = initialValue || {};
  const oldContact = old.contact || {};

  let education = [{ ...emptyEducation }];
  if (old.education && old.education.length > 0) {
    education = old.education;
  }

  let experience = [{ ...emptyExperience }];
  if (old.experience && old.experience.length > 0) {
    experience = old.experience;
  }

  let projects = [{ ...emptyProject }];
  if (old.projects && old.projects.length > 0) {
    projects = old.projects.map(function (project) {
      return {
        title: project.title || "",
        description: project.description || "",
        technologiesText: listToText(project.technologies),
        link: project.link || "",
      };
    });
  }

  return {
    name: old.name || "",
    professionalTitle: old.professionalTitle || "",
    bio: old.bio || "",
    education: education,
    skillsText: listToText(old.skills),
    projects: projects,
    experience: experience,
    contact: {
      email: oldContact.email || "",
      linkedin: oldContact.linkedin || "",
      github: oldContact.github || "",
      website: oldContact.website || "",
    },
  };
}

// True if the list exists and has at least one item
function hasItems(list) {
  return Array.isArray(list) && list.length > 0;
}

// Puts the data found in the CV into the form.
// Anything the CV did not have stays as it was.
function mergeCv(oldForm, cv) {
  const fromCv = makeStartingForm(cv);
  return {
    name: fromCv.name || oldForm.name,
    professionalTitle: fromCv.professionalTitle || oldForm.professionalTitle,
    bio: fromCv.bio || oldForm.bio,
    education: hasItems(cv.education) ? fromCv.education : oldForm.education,
    skillsText: fromCv.skillsText || oldForm.skillsText,
    projects: hasItems(cv.projects) ? fromCv.projects : oldForm.projects,
    experience: hasItems(cv.experience) ? fromCv.experience : oldForm.experience,
    contact: {
      email: fromCv.contact.email || oldForm.contact.email,
      linkedin: fromCv.contact.linkedin || oldForm.contact.linkedin,
      github: fromCv.contact.github || oldForm.contact.github,
      website: fromCv.contact.website || oldForm.contact.website,
    },
  };
}

// Makes a list of the things we did not find in the CV
function findMissing(cv) {
  const missing = [];
  if (!cv.name) missing.push("full name");
  if (!cv.professionalTitle) missing.push("professional title");
  if (!hasItems(cv.education)) missing.push("education");
  if (!hasItems(cv.skills)) missing.push("skills");
  if (!hasItems(cv.projects)) missing.push("projects");
  if (!hasItems(cv.experience)) missing.push("experience");
  if (!cv.bio) missing.push("about me (you can use Suggest with AI in the last step)");
  if (!cv.contact.email) missing.push("email");
  if (!cv.contact.github) missing.push("GitHub");
  if (!cv.contact.linkedin) missing.push("LinkedIn");
  return missing;
}

function ProfileForm({ onSave, onCancel, initialValue }) {
  const [form, setForm] = useState(makeStartingForm(initialValue));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});

  // AI: ai keeps loading/error, aiTarget says which button was clicked
  // ("bio" or "project-0", "project-1"...), suggestion is the text the AI wrote
  const ai = useAI();
  const [aiTarget, setAiTarget] = useState("");
  const [suggestion, setSuggestion] = useState(null);

  // After a CV is read: null (no CV yet) or the list of things the CV did not have
  const [cvMissing, setCvMissing] = useState(null);

  const lastStep = stepTitles.length - 1;

  // ---------- typing in the inputs ----------

  // For name, professionalTitle, bio, skillsText
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // For the contact fields
  function handleContactChange(event) {
    const newContact = { ...form.contact, [event.target.name]: event.target.value };
    setForm({ ...form, contact: newContact });
  }

  // For education, projects and experience (they are lists)
  function handleListChange(listName, index, event) {
    const newList = [...form[listName]];
    newList[index] = { ...newList[index], [event.target.name]: event.target.value };
    setForm({ ...form, [listName]: newList });
  }

  // ---------- add and remove ----------

  function addItem(listName, emptyItem) {
    const newList = [...form[listName], { ...emptyItem }];
    setForm({ ...form, [listName]: newList });
  }

  function removeItem(listName, index) {
    const newList = form[listName].filter(function (item, i) {
      return i !== index;
    });
    setForm({ ...form, [listName]: newList });
  }

  // ---------- validation ----------

  // Only the name and the title are required
  function validate() {
    const newErrors = {};
    if (form.name.trim() === "") {
      newErrors.name = "Enter your full name";
    }
    if (form.professionalTitle.trim() === "") {
      newErrors.professionalTitle = "Enter your professional title";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ---------- AI ----------

  // Suggests an About Me text from the skills, projects and GitHub
  async function handleSuggestBio() {
    setAiTarget("bio");
    setSuggestion(null);

    const skills = textToList(form.skillsText);
    const projects = form.projects
      .filter(function (project) {
        return project.title.trim() !== "";
      })
      .map(function (project) {
        return { title: project.title.trim(), technologies: project.technologiesText };
      });

    if (skills.length === 0 && projects.length === 0) {
      ai.setError("Add some skills or projects first, so the AI has something to work with.");
      return;
    }

    const text = await ai.run(async function () {
      const github = await fetchGithubSummary(form.contact.github);
      return suggestAboutMe({
        name: form.name.trim(),
        title: form.professionalTitle.trim(),
        skills: skills,
        projects: projects,
        github: github,
      });
    });

    if (text) {
      setSuggestion({ target: "bio", text: text });
    }
  }

  // Improves the description of one project
  async function handleImproveProject(index) {
    const project = form.projects[index];
    setAiTarget("project-" + index);
    setSuggestion(null);

    if (project.title.trim() === "" || project.description.trim().length < 10) {
      ai.setError("Write the project title and a short description first.");
      return;
    }

    const text = await ai.run(function () {
      return improveProjectDescription({
        title: project.title.trim(),
        description: project.description.trim(),
        technologies: project.technologiesText,
      });
    });

    if (text) {
      setSuggestion({ target: "project-" + index, text: text });
    }
  }

  // The user chooses a CV file. The AI reads it and we fill the form.
  async function handleCvUpload(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) {
      return;
    }

    setAiTarget("cv");
    setSuggestion(null);
    setCvMissing(null);

    const cv = await ai.run(function () {
      return extractCv(file);
    });
    input.value = ""; // so the same file can be chosen again

    if (cv) {
      setForm(function (oldForm) {
        return mergeCv(oldForm, cv);
      });
      setErrors({});
      setCvMissing(findMissing(cv));
    }
  }

  // The user accepts the AI text, so we put it in the form
  function acceptSuggestion() {
    if (suggestion.target === "bio") {
      setForm({ ...form, bio: suggestion.text });
    } else {
      const index = Number(suggestion.target.replace("project-", ""));
      const newList = [...form.projects];
      newList[index] = { ...newList[index], description: suggestion.text };
      setForm({ ...form, projects: newList });
    }
    setSuggestion(null);
  }

  // ---------- Back and Continue ----------

  function goNext() {
    // The required fields are on the first step, so check them before leaving it
    if (step === 0 && !validate()) {
      return;
    }
    setStep(step + 1);
  }

  function goBack() {
    setStep(step - 1);
  }

  // ---------- Save ----------

  function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      setStep(0);
      return;
    }

    // Remove the blocks the user left empty
    const education = form.education.filter(function (item) {
      return item.institution.trim() !== "" || item.degree.trim() !== "";
    });

    const experience = form.experience.filter(function (item) {
      return item.role.trim() !== "" || item.organization.trim() !== "";
    });

    // Only keep projects that have a title, and turn the technologies text into a list
    const projects = [];
    for (let i = 0; i < form.projects.length; i++) {
      const project = form.projects[i];
      if (project.title.trim() !== "") {
        projects.push({
          title: project.title.trim(),
          description: project.description,
          technologies: textToList(project.technologiesText),
          link: project.link,
        });
      }
    }

    const portfolioData = {
      name: form.name.trim(),
      professionalTitle: form.professionalTitle.trim(),
      bio: form.bio,
      education: education,
      skills: textToList(form.skillsText),
      projects: projects,
      experience: experience,
      contact: form.contact,
    };

    if (onSave) {
      onSave(portfolioData);
    }
  }

  // ---------- what we show on the screen ----------

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <h2 className="form-title">Your profile</h2>

      <div className="steps">
        {stepTitles.map(function (title, index) {
          let className = "step";
          if (index === step) {
            className = "step current";
          } else if (index < step) {
            className = "step done";
          }
          return (
            <div key={title} className={className}>
              <span className="step-number">{index + 1}</span>
              <span className="step-name">{title}</span>
            </div>
          );
        })}
      </div>

      {/* Step 1: personal information */}
      {step === 0 && (
        <div>
          <div className="cv-box">
            <label htmlFor="cv-file">Already have a CV? Upload it and we will fill the form for you.</label>
            <input
              id="cv-file"
              type="file"
              accept="application/pdf"
              disabled={ai.loading}
              onChange={handleCvUpload}
            />
            <p className="hint">
              PDF only, up to 4 MB. The CV is sent to the AI service to read it. You can check
              and change everything after.
            </p>
            {ai.loading && aiTarget === "cv" && <p className="hint">Reading your CV...</p>}
            {aiTarget === "cv" && ai.error && <p className="error">{ai.error}</p>}
            {cvMissing && (
              <div className="cv-notice">
                <p>Your CV was read. Please check every step and fix anything that is wrong.</p>
                {cvMissing.length > 0 ? (
                  <p>We did not find: {cvMissing.join(", ")}. Please add these yourself.</p>
                ) : (
                  <p>We found everything we need.</p>
                )}
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" value={form.name} onChange={handleChange} />
            {errors.name && <p className="error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="professionalTitle">Professional title</label>
            <input
              id="professionalTitle"
              name="professionalTitle"
              type="text"
              placeholder="Front-end developer"
              value={form.professionalTitle}
              onChange={handleChange}
            />
            {errors.professionalTitle && <p className="error">{errors.professionalTitle}</p>}
          </div>
        </div>
      )}

      {/* Step 2: education and skills */}
      {step === 1 && (
        <div>
          <h3>Education</h3>
          {form.education.map(function (item, index) {
            return (
              <div className="block" key={index}>
                <div className="field">
                  <label htmlFor={"institution-" + index}>Institution</label>
                  <input
                    id={"institution-" + index}
                    name="institution"
                    type="text"
                    value={item.institution}
                    onChange={function (event) {
                      handleListChange("education", index, event);
                    }}
                  />
                </div>

                <div className="field">
                  <label htmlFor={"degree-" + index}>Degree</label>
                  <input
                    id={"degree-" + index}
                    name="degree"
                    type="text"
                    value={item.degree}
                    onChange={function (event) {
                      handleListChange("education", index, event);
                    }}
                  />
                </div>

                <div className="row">
                  <div className="field">
                    <label htmlFor={"startDate-" + index}>Start date</label>
                    <input
                      id={"startDate-" + index}
                      name="startDate"
                      type="text"
                      placeholder="2023"
                      value={item.startDate}
                      onChange={function (event) {
                        handleListChange("education", index, event);
                      }}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor={"endDate-" + index}>End date</label>
                    <input
                      id={"endDate-" + index}
                      name="endDate"
                      type="text"
                      placeholder="2027"
                      value={item.endDate}
                      onChange={function (event) {
                        handleListChange("education", index, event);
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-remove"
                  onClick={function () {
                    removeItem("education", index);
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="btn-add"
            onClick={function () {
              addItem("education", emptyEducation);
            }}
          >
            Add education
          </button>

          <h3>Skills</h3>
          <div className="field">
            <label htmlFor="skillsText">Skills, separated by commas</label>
            <input
              id="skillsText"
              name="skillsText"
              type="text"
              placeholder="React, JavaScript, CSS"
              value={form.skillsText}
              onChange={handleChange}
            />
          </div>
        </div>
      )}

      {/* Step 3: projects and experience */}
      {step === 2 && (
        <div>
          <h3>Projects</h3>
          {form.projects.map(function (item, index) {
            return (
              <div className="block" key={index}>
                <div className="field">
                  <label htmlFor={"title-" + index}>Project title</label>
                  <input
                    id={"title-" + index}
                    name="title"
                    type="text"
                    value={item.title}
                    onChange={function (event) {
                      handleListChange("projects", index, event);
                    }}
                  />
                </div>

                <div className="field">
                  <label htmlFor={"projectDescription-" + index}>Description</label>
                  <textarea
                    id={"projectDescription-" + index}
                    name="description"
                    rows="3"
                    value={item.description}
                    onChange={function (event) {
                      handleListChange("projects", index, event);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-ai"
                    disabled={ai.loading}
                    onClick={function () {
                      handleImproveProject(index);
                    }}
                  >
                    {ai.loading && aiTarget === "project-" + index
                      ? "Improving..."
                      : "Improve with AI"}
                  </button>
                  {aiTarget === "project-" + index && ai.error && (
                    <p className="error">{ai.error}</p>
                  )}
                  {suggestion && suggestion.target === "project-" + index && (
                    <AiSuggestion
                      text={suggestion.text}
                      onUse={acceptSuggestion}
                      onDismiss={function () {
                        setSuggestion(null);
                      }}
                    />
                  )}
                </div>

                <div className="field">
                  <label htmlFor={"technologiesText-" + index}>Technologies, separated by commas</label>
                  <input
                    id={"technologiesText-" + index}
                    name="technologiesText"
                    type="text"
                    placeholder="React, Node.js"
                    value={item.technologiesText}
                    onChange={function (event) {
                      handleListChange("projects", index, event);
                    }}
                  />
                </div>

                <div className="field">
                  <label htmlFor={"link-" + index}>Project link</label>
                  <input
                    id={"link-" + index}
                    name="link"
                    type="text"
                    value={item.link}
                    onChange={function (event) {
                      handleListChange("projects", index, event);
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="btn-remove"
                  onClick={function () {
                    removeItem("projects", index);
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="btn-add"
            onClick={function () {
              addItem("projects", emptyProject);
            }}
          >
            Add project
          </button>

          <h3>Experience</h3>
          {form.experience.map(function (item, index) {
            return (
              <div className="block" key={index}>
                <div className="field">
                  <label htmlFor={"role-" + index}>Role</label>
                  <input
                    id={"role-" + index}
                    name="role"
                    type="text"
                    value={item.role}
                    onChange={function (event) {
                      handleListChange("experience", index, event);
                    }}
                  />
                </div>

                <div className="field">
                  <label htmlFor={"organization-" + index}>Organization</label>
                  <input
                    id={"organization-" + index}
                    name="organization"
                    type="text"
                    value={item.organization}
                    onChange={function (event) {
                      handleListChange("experience", index, event);
                    }}
                  />
                </div>

                <div className="field">
                  <label htmlFor={"experienceDescription-" + index}>Description</label>
                  <textarea
                    id={"experienceDescription-" + index}
                    name="description"
                    rows="3"
                    value={item.description}
                    onChange={function (event) {
                      handleListChange("experience", index, event);
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="btn-remove"
                  onClick={function () {
                    removeItem("experience", index);
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="btn-add"
            onClick={function () {
              addItem("experience", emptyExperience);
            }}
          >
            Add experience
          </button>
        </div>
      )}

      {/* Step 4: about me and contact information */}
      {step === 3 && (
        <div>
          <div className="field">
            <label htmlFor="bio">About me</label>
            <textarea id="bio" name="bio" rows="5" value={form.bio} onChange={handleChange} />
            <button
              type="button"
              className="btn-ai"
              disabled={ai.loading}
              onClick={handleSuggestBio}
            >
              {ai.loading && aiTarget === "bio" ? "Writing..." : "Suggest with AI"}
            </button>
            <p className="hint">
              The AI uses your skills, projects, and the GitHub username below.
            </p>
            {aiTarget === "bio" && ai.error && <p className="error">{ai.error}</p>}
            {suggestion && suggestion.target === "bio" && (
              <AiSuggestion
                text={suggestion.text}
                onUse={acceptSuggestion}
                onDismiss={function () {
                  setSuggestion(null);
                }}
              />
            )}
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.contact.email}
              onChange={handleContactChange}
            />
          </div>

          <div className="field">
            <label htmlFor="linkedin">LinkedIn</label>
            <input
              id="linkedin"
              name="linkedin"
              type="text"
              value={form.contact.linkedin}
              onChange={handleContactChange}
            />
          </div>

          <div className="field">
            <label htmlFor="github">GitHub</label>
            <input
              id="github"
              name="github"
              type="text"
              value={form.contact.github}
              onChange={handleContactChange}
            />
          </div>

          <div className="field">
            <label htmlFor="website">Personal website</label>
            <input
              id="website"
              name="website"
              type="text"
              value={form.contact.website}
              onChange={handleContactChange}
            />
          </div>
        </div>
      )}

      {/* Buttons at the bottom */}
      <div className="buttons">
        <div>
          {step > 0 && (
            <button type="button" className="btn-plain" onClick={goBack}>
              Back
            </button>
          )}
          {step === 0 && onCancel && (
            <button type="button" className="btn-plain" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>

        <div>
          {step < lastStep && (
            <button type="button" className="btn-main" onClick={goNext}>
              Continue
            </button>
          )}
          {step === lastStep && (
            <button type="submit" className="btn-main">
              Save information
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

export default ProfileForm;
