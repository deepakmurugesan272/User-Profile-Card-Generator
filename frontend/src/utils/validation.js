const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const SOCIAL_KEYS = ["github", "linkedin", "twitter", "website"];

export const INITIAL_FORM_STATE = {
  name: "",
  title: "",
  bio: "",
  image: "",
  email: "",
  skills: "",
  socials: {
    github: "",
    linkedin: "",
    twitter: "",
    website: "",
  },
};

export const SAMPLE_FORM_STATE = {
  name: "Deepak M",
  title: "Full-Stack Software Engineer",
  bio: "Passionate about building clean, accessible web applications with React, Python, and modern cloud architectures.",
  image:
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
  email: "deepak@example.com",
  skills: "Python, Flask, React, JavaScript, REST APIs, CSS3",
  socials: {
    github: "https://github.com/deepak-m",
    linkedin: "https://linkedin.com/in/deepak-m",
    twitter: "https://x.com/deepak_dev",
    website: "https://deepak.dev",
  },
};

/**
 * Validate whether a string is a valid http:// or https:// URL.
 */
export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Parse a comma-separated skills string into a deduplicated array of trimmed strings.
 */
export function parseSkillsInput(rawSkills) {
  if (!rawSkills || typeof rawSkills !== "string") return [];
  const seen = new Set();
  const result = [];

  for (const part of rawSkills.split(",")) {
    const cleaned = part.trim().replace(/\s+/g, " ");
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

/**
 * Compute 1-2 uppercase initials from a user's full name.
 */
export function computeInitials(fullName) {
  const parts = (fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Validate all required and optional form fields on the client before submitting.
 * Returns a dictionary of fieldKey -> errorMessage.
 */
export function validateProfileForm(formData) {
  const errors = {};

  const name = formData.name.trim().replace(/\s+/g, " ");
  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2) {
    errors.name = "Full name must be at least 2 characters.";
  } else if (name.length > 100) {
    errors.name = "Full name must be 100 characters or fewer.";
  }

  const title = formData.title.trim().replace(/\s+/g, " ");
  if (!title) {
    errors.title = "Professional title is required.";
  } else if (title.length < 2) {
    errors.title = "Professional title must be at least 2 characters.";
  } else if (title.length > 120) {
    errors.title = "Professional title must be 120 characters or fewer.";
  }

  const bio = formData.bio.trim();
  if (!bio) {
    errors.bio = "Short bio is required.";
  } else if (bio.length < 5) {
    errors.bio = "Short bio must be at least 5 characters.";
  } else if (bio.length > 500) {
    errors.bio = "Short bio must be 500 characters or fewer.";
  }

  const image = formData.image.trim();
  if (!image) {
    errors.image = "Profile image URL is required.";
  } else if (!isValidHttpUrl(image)) {
    errors.image = "Enter a valid URL starting with http:// or https://.";
  }

  const email = formData.email.trim();
  if (!email) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address (e.g., name@example.com).";
  }

  const skills = parseSkillsInput(formData.skills);
  if (skills.length === 0) {
    errors.skills = "Add at least one skill (separated by commas).";
  } else if (skills.length > 20) {
    errors.skills = "You can list up to 20 skills.";
  } else if (skills.some((s) => s.length > 40)) {
    errors.skills = "Each skill must be 40 characters or fewer.";
  }

  for (const key of SOCIAL_KEYS) {
    const link = (formData.socials?.[key] || "").trim();
    if (link && !isValidHttpUrl(link)) {
      errors[`socials.${key}`] =
        `Enter a valid ${key.charAt(0).toUpperCase() + key.slice(1)} URL (http:// or https://).`;
    }
  }

  return errors;
}
