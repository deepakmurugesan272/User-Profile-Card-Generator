import { useMemo, useState } from "react";
import ProfileCard from "./components/ProfileCard";
import ProfileForm from "./components/ProfileForm";
import { generateProfile } from "./services/api";
import {
  INITIAL_FORM_STATE,
  SAMPLE_FORM_STATE,
  computeInitials,
  parseSkillsInput,
  validateProfileForm,
} from "./utils/validation";
import "./App.css";

export default function App() {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [generatedProfile, setGeneratedProfile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Build live preview card data from current form inputs when no generated card is active
  const previewProfile = useMemo(() => {
    const trimmedName = formData.name.trim().replace(/\s+/g, " ");
    return {
      name: trimmedName,
      title: formData.title.trim().replace(/\s+/g, " "),
      bio: formData.bio.trim(),
      image: formData.image.trim(),
      email: formData.email.trim(),
      skills: parseSkillsInput(formData.skills),
      socials: {
        github: formData.socials.github.trim(),
        linkedin: formData.socials.linkedin.trim(),
        twitter: formData.socials.twitter.trim(),
        website: formData.socials.website.trim(),
      },
      initials: computeInitials(trimmedName),
    };
  }, [formData]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setGeneratedProfile(null);
    setApiError("");
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSocialChange = (socialKey, value) => {
    setFormData((prev) => ({
      ...prev,
      socials: { ...prev.socials, [socialKey]: value },
    }));
    setGeneratedProfile(null);
    setApiError("");
    const errorKey = `socials.${socialKey}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
  };

  const handleLoadSample = () => {
    setFormData({
      ...SAMPLE_FORM_STATE,
      socials: { ...SAMPLE_FORM_STATE.socials },
    });
    setErrors({});
    setApiError("");
    setGeneratedProfile(null);
  };

  const handleReset = () => {
    setFormData({
      ...INITIAL_FORM_STATE,
      socials: { ...INITIAL_FORM_STATE.socials },
    });
    setErrors({});
    setApiError("");
    setGeneratedProfile(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const clientErrors = validateProfileForm(formData);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        title: formData.title,
        bio: formData.bio,
        image: formData.image,
        email: formData.email,
        skills: parseSkillsInput(formData.skills),
        socials: formData.socials,
      };

      const profile = await generateProfile(payload);
      setGeneratedProfile(profile);
    } catch (err) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        setErrors(err.fieldErrors);
      }
      setApiError(
        err.message || "Could not generate profile. Please check your inputs."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedProfile = generatedProfile || previewProfile;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-badge">React + Flask Full-Stack App</div>
        <h1 className="app-title">User Profile Card Generator</h1>
        <p className="app-description">
          Craft a sleek digital profile card in real time, validate and format it
          through the Python Flask REST API, and export it as a high-resolution
          PNG.
        </p>
      </header>

      <main className="workspace-grid">
        <ProfileForm
          formData={formData}
          errors={errors}
          isSubmitting={isSubmitting}
          apiError={apiError}
          onFieldChange={handleFieldChange}
          onSocialChange={handleSocialChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          onLoadSample={handleLoadSample}
        />

        <div className="preview-column">
          <ProfileCard
            profile={displayedProfile}
            isGenerated={Boolean(generatedProfile)}
          />
        </div>
      </main>
    </div>
  );
}
