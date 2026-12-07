import { useEffect, useState } from "react";
import { downloadProfileCardAsPng } from "../utils/downloadCard";
import { computeInitials } from "../utils/validation";

const SOCIAL_META = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "twitter", label: "X / Twitter" },
  { key: "website", label: "Website" },
];

function SocialIcon({ type }) {
  switch (type) {
    case "github":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-svg">
          <path
            fill="currentColor"
            d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-svg">
          <path
            fill="currentColor"
            d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
          />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-svg">
          <path
            fill="currentColor"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-svg">
          <path
            fill="currentColor"
            d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm6.93 9h-3.17a15.3 15.3 0 0 0-1.38-5.06A8.03 8.03 0 0 1 18.93 11ZM12 4.07c.84 1.19 1.54 3.43 1.84 6.93h-3.68C10.46 7.5 11.16 5.26 12 4.07ZM4.26 14A7.7 7.7 0 0 1 4 12a7.7 7.7 0 0 1 .26-2h3.43a16.8 16.8 0 0 0-.19 2c0 .68.07 1.35.19 2Zm.81 2h3.17a15.3 15.3 0 0 0 1.38 5.06A8.03 8.03 0 0 1 5.07 16Zm3.17-8H5.07a8.03 8.03 0 0 1 4.55-5.06A15.3 15.3 0 0 0 8.24 8ZM12 19.93c-.84-1.19-1.54-3.43-1.84-6.93h3.68c-.3 3.5-1 5.74-1.84 6.93ZM14.38 14a14.4 14.4 0 0 1-4.76 0 14.3 14.3 0 0 1-.12-2 14.3 14.3 0 0 1 .12-2 14.4 14.4 0 0 1 4.76 0 14.3 14.3 0 0 1 .12 2 14.3 14.3 0 0 1-.12 2Zm.24 7.06A15.3 15.3 0 0 0 16 16h3.17a8.03 8.03 0 0 1-4.55 5.06ZM16.31 14c.12-.65.19-1.32.19-2s-.07-1.35-.19-2h3.43a7.7 7.7 0 0 1 .26 2 7.7 7.7 0 0 1-.26 2Z"
          />
        </svg>
      );
  }
}

/**
 * Displays either the live preview or the backend-generated profile card,
 * with graceful avatar fallback and PNG export.
 */
export default function ProfileCard({ profile, isGenerated }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [profile.image]);

  const activeSocials = SOCIAL_META.filter(
    ({ key }) => Boolean(profile.socials?.[key]?.trim())
  );

  const hasContent = Boolean(
    profile.name ||
      profile.title ||
      profile.bio ||
      profile.email ||
      profile.image ||
      (profile.skills && profile.skills.length > 0)
  );

  const handleDownload = async () => {
    if (!hasContent || downloading) return;
    setDownloading(true);
    try {
      await downloadProfileCardAsPng(profile);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } finally {
      setDownloading(false);
    }
  };

  const initials = profile.initials || computeInitials(profile.name);

  return (
    <section className="panel preview-panel" aria-labelledby="preview-heading">
      <div className="panel-header">
        <div>
          <h2 id="preview-heading" className="panel-title">
            {isGenerated ? "Generated Profile Card" : "Live Card Preview"}
          </h2>
          <p className="panel-subtitle">
            {isGenerated
              ? "Processed and validated by the Flask REST API."
              : "Updates automatically as you type."}
          </p>
        </div>
        <span
          className={`status-badge ${
            isGenerated ? "badge-verified" : "badge-preview"
          }`}
        >
          {isGenerated ? "Flask Verified" : "Live Preview"}
        </span>
      </div>

      <article className="profile-card">
        <div className="card-banner">
          <div className="banner-glow" aria-hidden="true" />
        </div>

        <div className="card-body">
          <div className="avatar-wrapper">
            {profile.image && !imageFailed ? (
              <img
                src={profile.image}
                alt={`${profile.name || "User"} profile`}
                className="avatar-img"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="avatar-fallback" aria-label="Profile initials">
                {initials}
              </div>
            )}
          </div>

          <div className="card-identity">
            <h3 className="card-name">
              {profile.name || "Your Full Name"}
            </h3>
            <p className="card-title">
              {profile.title || "Your Professional Title"}
            </p>
            <div className="card-email-row">
              {profile.email ? (
                <a href={`mailto:${profile.email}`} className="card-email">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="email-svg"
                  >
                    <path
                      fill="currentColor"
                      d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z"
                    />
                  </svg>
                  <span>{profile.email}</span>
                </a>
              ) : (
                <span className="card-email-placeholder">
                  your.email@example.com
                </span>
              )}
            </div>
          </div>

          <hr className="card-divider" />

          <div className="card-section">
            <h4 className="section-label">About Me</h4>
            <p className="card-bio">
              {profile.bio ||
                "Your short biography will appear here as you fill out the form."}
            </p>
          </div>

          <div className="card-section">
            <h4 className="section-label">Skills & Expertise</h4>
            {profile.skills && profile.skills.length > 0 ? (
              <ul className="skills-list">
                {profile.skills.map((skill) => (
                  <li key={skill} className="skill-pill">
                    {skill}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-hint">
                Add comma-separated skills to highlight your strengths.
              </p>
            )}
          </div>

          {activeSocials.length > 0 && (
            <div className="card-section">
              <h4 className="section-label">Connect</h4>
              <div className="social-links">
                {activeSocials.map(({ key, label }) => (
                  <a
                    key={key}
                    href={profile.socials[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-link-btn"
                  >
                    <SocialIcon type={key} />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      <div className="card-footer-actions">
        <button
          type="button"
          className="btn-download"
          onClick={handleDownload}
          disabled={!hasContent || downloading}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="btn-icon">
            <path
              fill="currentColor"
              d="M5 20h14v-2H5v2Zm7-18v10.17l3.59-3.58L17 10l-5 5-5-5 1.41-1.41L11 12.17V2h1Z"
            />
          </svg>
          {downloading
            ? "Preparing PNG..."
            : downloadSuccess
              ? "Downloaded PNG!"
              : "Download Profile Card"}
        </button>
      </div>
    </section>
  );
}
