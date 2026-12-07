"""
User Profile Card Generator - Flask Backend API

Provides a REST API endpoint (POST /api/generate-profile) that receives
user profile form data as JSON, validates and formats all fields, and
returns a structured profile card payload.
"""

from datetime import datetime, timezone
import re
from urllib.parse import urlparse

from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)

# Enable CORS for /api/* routes so the React frontend can communicate
# independently during local development and production deployments.
CORS(app, resources={r"/api/*": {"origins": "*"}})

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
SOCIAL_KEYS = ("github", "linkedin", "twitter", "website")


def is_valid_http_url(value: str) -> bool:
    """Return True if value is a well-formed http or https URL with a host."""
    try:
        parsed = urlparse(value)
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except ValueError:
        return False


def collapse_whitespace(text: str) -> str:
    """Trim outer whitespace and collapse internal runs of whitespace."""
    return " ".join(text.strip().split())


def compute_initials(full_name: str) -> str:
    """Build 1-2 uppercase initials from a formatted full name."""
    parts = [part for part in full_name.split(" ") if part]
    if not parts:
        return "?"
    if len(parts) == 1:
        return parts[0][0].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def parse_skills(raw_skills) -> list[str]:
    """
    Normalize skills from either a comma-separated string or a list of strings.
    Preserves order while removing duplicates (case-insensitive) and blanks.
    """
    if isinstance(raw_skills, str):
        items = raw_skills.split(",")
    elif isinstance(raw_skills, list):
        items = [str(item) for item in raw_skills if isinstance(item, (str, int, float))]
    else:
        return []

    seen: set[str] = set()
    cleaned: list[str] = []
    for item in items:
        skill = collapse_whitespace(item)
        if not skill:
            continue
        lowered = skill.lower()
        if lowered not in seen:
            seen.add(lowered)
            cleaned.append(skill)
    return cleaned


def validate_and_format_profile(payload: dict) -> tuple[dict | None, dict[str, str]]:
    """
    Validate incoming profile JSON payload and return (formatted_profile, errors).
    If errors is non-empty, formatted_profile will be None.
    """
    errors: dict[str, str] = {}

    raw_name = payload.get("name")
    raw_title = payload.get("title")
    raw_bio = payload.get("bio")
    raw_image = payload.get("image")
    raw_email = payload.get("email")
    raw_skills = payload.get("skills")
    raw_socials = payload.get("socials")

    # Full Name validation
    name = collapse_whitespace(raw_name) if isinstance(raw_name, str) else ""
    if not name:
        errors["name"] = "Full name is required."
    elif len(name) < 2:
        errors["name"] = "Full name must be at least 2 characters long."
    elif len(name) > 100:
        errors["name"] = "Full name must be 100 characters or fewer."

    # Professional Title validation
    title = collapse_whitespace(raw_title) if isinstance(raw_title, str) else ""
    if not title:
        errors["title"] = "Professional title is required."
    elif len(title) < 2:
        errors["title"] = "Professional title must be at least 2 characters long."
    elif len(title) > 120:
        errors["title"] = "Professional title must be 120 characters or fewer."

    # Short Bio validation
    bio = raw_bio.strip() if isinstance(raw_bio, str) else ""
    if not bio:
        errors["bio"] = "Short bio is required."
    elif len(bio) < 5:
        errors["bio"] = "Short bio must be at least 5 characters long."
    elif len(bio) > 500:
        errors["bio"] = "Short bio must be 500 characters or fewer."

    # Profile Image URL validation
    image = raw_image.strip() if isinstance(raw_image, str) else ""
    if not image:
        errors["image"] = "Profile image URL is required."
    elif not is_valid_http_url(image):
        errors["image"] = "Please enter a valid image URL starting with http:// or https://."

    # Email validation
    email = raw_email.strip().lower() if isinstance(raw_email, str) else ""
    if not email:
        errors["email"] = "Email address is required."
    elif not EMAIL_REGEX.match(email):
        errors["email"] = "Please enter a valid email address."

    # Skills validation
    skills = parse_skills(raw_skills)
    if not skills:
        errors["skills"] = "Please provide at least one skill."
    elif len(skills) > 20:
        errors["skills"] = "You can add up to 20 skills."
    elif any(len(skill) > 40 for skill in skills):
        errors["skills"] = "Each skill must be 40 characters or fewer."

    # Optional Social Media Links validation
    formatted_socials: dict[str, str] = {}
    if raw_socials is not None:
        if not isinstance(raw_socials, dict):
            errors["socials"] = "Social media links must be provided as an object."
        else:
            for key in SOCIAL_KEYS:
                raw_link = raw_socials.get(key)
                if raw_link is None:
                    continue
                if not isinstance(raw_link, str):
                    errors[f"socials.{key}"] = f"Invalid {key.capitalize()} link format."
                    continue
                link = raw_link.strip()
                if not link:
                    continue
                if not is_valid_http_url(link):
                    errors[f"socials.{key}"] = (
                        f"{key.capitalize()} link must start with http:// or https://."
                    )
                else:
                    formatted_socials[key] = link

    if errors:
        return None, errors

    profile = {
        "name": name,
        "title": title,
        "bio": bio,
        "image": image,
        "email": email,
        "skills": skills,
        "socials": formatted_socials,
        "initials": compute_initials(name),
        "generatedAt": datetime.now(timezone.utc).isoformat(),
    }
    return profile, {}


@app.get("/api/health")
def health_check():
    """Simple health check endpoint for monitoring and local verification."""
    return jsonify({"status": "ok", "service": "user-profile-generator-api"}), 200


@app.post("/api/generate-profile")
def generate_profile():
    """
    Validate submitted profile details and return a formatted profile card JSON response.
    """
    if not request.is_json:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Request body must be valid JSON with Content-Type: application/json.",
                    "errors": {},
                }
            ),
            400,
        )

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Malformed JSON payload. Expected a JSON object.",
                    "errors": {},
                }
            ),
            400,
        )

    profile, errors = validate_and_format_profile(payload)
    if errors:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Please fix the highlighted validation errors.",
                    "errors": errors,
                }
            ),
            400,
        )

    return jsonify({"success": True, "profile": profile}), 200


@app.errorhandler(404)
def handle_not_found(_error):
    """Return consistent JSON for unknown routes."""
    return jsonify({"success": False, "message": "Endpoint not found."}), 404


@app.errorhandler(405)
def handle_method_not_allowed(_error):
    """Return consistent JSON for unsupported HTTP methods."""
    return jsonify({"success": False, "message": "HTTP method not allowed."}), 405


@app.errorhandler(500)
def handle_internal_error(_error):
    """Return consistent JSON for unexpected server errors."""
    return (
        jsonify(
            {
                "success": False,
                "message": "An unexpected server error occurred. Please try again.",
            }
        ),
        500,
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
