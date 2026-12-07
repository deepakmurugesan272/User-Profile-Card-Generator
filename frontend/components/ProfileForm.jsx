import { useEffect, useState } from "react";
import { parseSkillsInput } from "../utils/validation";

/**
 * Reusable profile input form with live image thumbnail preview,
 * parsed skill tags preview, and field-level validation feedback.
 */
export default function ProfileForm({
  formData,
  errors,
  isSubmitting,
  apiError,
  onFieldChange,
  onSocialChange,
  onSubmit,
  onReset,
  onLoadSample,
}) {
  const [thumbStatus, setThumbStatus] = useState("idle");

  useEffect(() => {
    const trimmed = formData.image.trim();
    if (!trimmed) {
      setThumbStatus("idle");
      return;
    }
    setThumbStatus("loading");
  }, [formData.image]);

  const parsedSkills = parseSkillsInput(formData.skills);

  return (
    <section className="panel form-panel" aria-labelledby="form-heading">
      <div className="panel-header">
        <div>
          <h2 id="form-heading" className="panel-title">
            Profile Information
          </h2>
          <p className="panel-subtitle">
            Enter your details to preview and generate a validated profile card.
          </p>
        </div>
        <button
          type="button"
          className="btn-ghost"
          onClick={onLoadSample}
          disabled={isSubmitting}
          title="Populate form with sample data"
        >
          Load Sample
        </button>
      </div>

      {apiError && (
        <div className="alert alert-error" role="alert">
          <span className="alert-dot" aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="profile-form">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Full Name <span className="required">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              placeholder="e.g., Deepak M"
              className={`form-input ${errors.name ? "input-error" : ""}`}
              maxLength={100}
              required
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="title" className="form-label">
              Professional Title <span className="required">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={(e) => onFieldChange("title", e.target.value)}
              placeholder="e.g., Full-Stack Developer"
              className={`form-input ${errors.title ? "input-error" : ""}`}
              maxLength={120}
              required
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email Address <span className="required">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => onFieldChange("email", e.target.value)}
            placeholder="e.g., deepak@example.com"
            className={`form-input ${errors.email ? "input-error" : ""}`}
            required
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="image" className="form-label">
            Profile Image URL <span className="required">*</span>
          </label>
          <div className="image-url-row">
            <input
              id="image"
              name="image"
              type="url"
              value={formData.image}
              onChange={(e) => onFieldChange("image", e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className={`form-input ${errors.image ? "input-error" : ""}`}
              required
            />
            <div className="thumb-preview" title="Image URL Preview">
              {formData.image.trim() && thumbStatus !== "error" ? (
                <img
                  src={formData.image.trim()}
                  alt="Thumbnail preview"
                  onLoad={() => setThumbStatus("loaded")}
                  onError={() => setThumbStatus("error")}
                />
              ) : (
                <span className="thumb-placeholder">
                  {thumbStatus === "error" ? "!" : "IMG"}
                </span>
              )}
            </div>
          </div>
          {thumbStatus === "error" && !errors.image && (
            <p className="field-hint">
              Image preview could not load from this URL. The card will display
              your initials as a fallback.
            </p>
          )}
          {errors.image && <p className="field-error">{errors.image}</p>}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="bio" className="form-label">
              Short Bio / About Me <span className="required">*</span>
            </label>
            <span className="char-count">{formData.bio.length} / 500</span>
          </div>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            value={formData.bio}
            onChange={(e) => onFieldChange("bio", e.target.value)}
            placeholder="Share a brief summary about your background, interests, and expertise..."
            className={`form-input form-textarea ${errors.bio ? "input-error" : ""}`}
            maxLength={500}
            required
          />
          {errors.bio && <p className="field-error">{errors.bio}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="skills" className="form-label">
            Skills <span className="required">*</span>
          </label>
          <input
            id="skills"
            name="skills"
            type="text"
            value={formData.skills}
            onChange={(e) => onFieldChange("skills", e.target.value)}
            placeholder="e.g., Python, Flask, React, JavaScript"
            className={`form-input ${errors.skills ? "input-error" : ""}`}
            required
          />
          <p className="field-hint">Separate multiple skills with commas.</p>
          {errors.skills && <p className="field-error">{errors.skills}</p>}

          {parsedSkills.length > 0 && (
            <div className="skill-preview-chips" aria-label="Parsed skills">
              {parsedSkills.map((skill) => (
                <span key={skill} className="skill-chip-mini">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <fieldset className="socials-fieldset">
          <legend className="socials-legend">
            Social Media Links <span className="optional-tag">(Optional)</span>
          </legend>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="social-github" className="form-label-sm">
                GitHub
              </label>
              <input
                id="social-github"
                type="url"
                value={formData.socials.github}
                onChange={(e) => onSocialChange("github", e.target.value)}
                placeholder="https://github.com/username"
                className={`form-input ${errors["socials.github"] ? "input-error" : ""}`}
              />
              {errors["socials.github"] && (
                <p className="field-error">{errors["socials.github"]}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="social-linkedin" className="form-label-sm">
                LinkedIn
              </label>
              <input
                id="social-linkedin"
                type="url"
                value={formData.socials.linkedin}
                onChange={(e) => onSocialChange("linkedin", e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className={`form-input ${errors["socials.linkedin"] ? "input-error" : ""}`}
              />
              {errors["socials.linkedin"] && (
                <p className="field-error">{errors["socials.linkedin"]}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="social-twitter" className="form-label-sm">
                X / Twitter
              </label>
              <input
                id="social-twitter"
                type="url"
                value={formData.socials.twitter}
                onChange={(e) => onSocialChange("twitter", e.target.value)}
                placeholder="https://x.com/username"
                className={`form-input ${errors["socials.twitter"] ? "input-error" : ""}`}
              />
              {errors["socials.twitter"] && (
                <p className="field-error">{errors["socials.twitter"]}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="social-website" className="form-label-sm">
                Portfolio / Website
              </label>
              <input
                id="social-website"
                type="url"
                value={formData.socials.website}
                onChange={(e) => onSocialChange("website", e.target.value)}
                placeholder="https://yourwebsite.com"
                className={`form-input ${errors["socials.website"] ? "input-error" : ""}`}
              />
              {errors["socials.website"] && (
                <p className="field-error">{errors["socials.website"]}</p>
              )}
            </div>
          </div>
        </fieldset>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Generating Profile...
              </>
            ) : (
              "Generate Profile"
            )}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onReset}
            disabled={isSubmitting}
          >
            Reset Form
          </button>
        </div>
      </form>
    </section>
  );
}
