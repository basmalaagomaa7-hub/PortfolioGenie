// ============================================================
// helpers.js
// Small helper functions used by ALL three templates.
// Each function is short and does ONE job.
// ============================================================

// ------------------------------------------------------------
// hasText(value)
// WHAT: returns true if a value has real text in it.
// WHY:  a blank string "" or only spaces "   " should count as empty.
// ------------------------------------------------------------
function hasText(value) {
  return String(value || "").trim() !== "";
}

// ------------------------------------------------------------
// cleanText(value)
// WHAT: turns a value into a trimmed string ("  hi " -> "hi").
// WHY:  so name/title/bio made of only spaces count as empty.
// ------------------------------------------------------------
function cleanText(value) {
  return String(value || "").trim();
}

// ------------------------------------------------------------
// removeEmptyItems(list)
// WHAT: takes a list of objects (education, projects, experience)
//       and removes the objects where EVERY field is blank.
// WHY:  Member 2's form can start with one blank entry. If the user
//       never fills it, we must not show an empty card.
// ------------------------------------------------------------
function removeEmptyItems(list) {
  // If it is not an array (for example undefined), return an empty array.
  if (!Array.isArray(list)) {
    return [];
  }

  return list.filter(function (item) {
    // Look at every value inside this object.
    const values = Object.values(item || {});
    // Keep the item if at least ONE value has content.
    return values.some(function (value) {
      if (Array.isArray(value)) {
        return value.length > 0; // e.g. technologies: ["React"]
      }
      return hasText(value); // e.g. title: "My App"
    });
  });
}

// ------------------------------------------------------------
// getSafeData(data)
// WHAT: copies the portfolioData object into a "safe" version where
//       nothing is undefined/null and every list is a real array.
// WHY:  this is what stops the templates from crashing when data is
//       missing or empty. Every template calls this first.
// NOTE: field names are EXACTLY Member 2's. Nothing is renamed.
// ------------------------------------------------------------
export function getSafeData(data) {
  const d = data || {}; // if data is null/undefined, use an empty object
  const c = d.contact || {}; // same idea for the contact object

  return {
    name: cleanText(d.name),
    professionalTitle: cleanText(d.professionalTitle),
    bio: cleanText(d.bio),
    education: removeEmptyItems(d.education),
    // skills is a list of strings: keep only the ones with text
    skills: Array.isArray(d.skills) ? d.skills.filter(hasText) : [],
    projects: removeEmptyItems(d.projects),
    experience: removeEmptyItems(d.experience),
    contact: {
      email: c.email || "",
      linkedin: c.linkedin || "",
      github: c.github || "",
      website: c.website || "",
    },
  };
}

// ------------------------------------------------------------
// makeLink(url)
// WHAT: adds "https://" if the user typed "github.com/me" only.
// WHY:  without https:// the browser treats it as a page inside
//       OUR website and the link breaks.
// ------------------------------------------------------------
export function makeLink(url) {
  if (!hasText(url)) {
    return "";
  }
  const cleanUrl = String(url).trim();
  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://")) {
    return cleanUrl;
  }
  return "https://" + cleanUrl;
}

// ------------------------------------------------------------
// getContactLinks(contact)
// WHAT: turns the contact object into a simple list we can map():
//       [ { label: "Email", href: "mailto:..." }, ... ]
//       Only contacts that the user filled in are included.
// WHY:  all three templates show contact links, so we write this once.
// ------------------------------------------------------------
export function getContactLinks(contact) {
  const links = [];

  if (hasText(contact.email)) {
    links.push({ label: "Email", href: "mailto:" + String(contact.email).trim() });
  }
  if (hasText(contact.linkedin)) {
    links.push({ label: "LinkedIn", href: makeLink(contact.linkedin) });
  }
  if (hasText(contact.github)) {
    links.push({ label: "GitHub", href: makeLink(contact.github) });
  }
  if (hasText(contact.website)) {
    links.push({ label: "Website", href: makeLink(contact.website) });
  }

  return links;
}

// ------------------------------------------------------------
// getDateRange(startDate, endDate)
// WHAT: builds text like "2021 - 2025" (or just one date, or "").
// WHY:  education has startDate and endDate; either may be empty.
// ------------------------------------------------------------
export function getDateRange(startDate, endDate) {
  if (hasText(startDate) && hasText(endDate)) {
    return startDate + " - " + endDate;
  }
  if (hasText(startDate)) {
    return startDate + " - Present";
  }
  return hasText(endDate) ? endDate : "";
}

// ------------------------------------------------------------
// getInitials(name)
// WHAT: "Layla Hassan" -> "LH". Used by the Creative template.
// ------------------------------------------------------------
export function getInitials(name) {
  const words = name.trim().split(" ").filter(hasText);
  if (words.length === 0) {
    return "";
  }
  if (words.length === 1) {
    return words[0][0].toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

// ------------------------------------------------------------
// scrollToSection(id)
// WHAT: smoothly scrolls the page to the element with this id.
// WHY:  used by the small navigation bar in the Modern template.
//       (We use this instead of <a href="#id"> so we do not change
//       the URL hash, which could confuse Member 1's routing.)
// ------------------------------------------------------------
export function scrollToSection(id) {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
}
