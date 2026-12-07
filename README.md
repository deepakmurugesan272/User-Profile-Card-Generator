# User Profile Card Generator

A full-stack **User Profile Card Generator** built with **React.js (Vite)** on the frontend and **Python Flask** on the backend. Users fill in their personal and professional details, preview their profile card live as they type, submit the data via an HTTP `POST` request to the Flask REST API for validation and formatting, and export the generated card as a PNG image.

---

## Project Structure

```text
user-profile-generator/
├── backend/
│   ├── app.py                 # Flask REST API server & validation logic
│   └── requirements.txt       # Python dependencies (Flask, Flask-CORS)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProfileCard.jsx  # Live preview & Flask-verified profile card
│   │   │   └── ProfileForm.jsx  # Validated profile input form
│   │   ├── services/
│   │   │   └── api.js           # Axios HTTP client for Flask API
│   │   ├── utils/
│   │   │   ├── downloadCard.js  # High-DPI HTML5 Canvas PNG exporter
│   │   │   └── validation.js    # Shared client validation & helpers
│   │   ├── App.css              # Responsive gradient UI styles
│   │   ├── App.jsx              # Root application state & integration
│   │   └── main.jsx             # React DOM entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Python 3.10+** (`python` and `pip`)
- **Node.js 18+** and **npm**

---

## 1. Backend Setup (Python Flask)

Open a terminal and navigate to the `backend` folder:

```bash
cd user-profile-generator/backend
```

Create and activate a virtual environment:

- **Windows (PowerShell):**
  ```powershell
  python -m venv .venv
  .\.venv\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  python3 -m venv .venv
  source .venv/bin/activate
  ```

Install dependencies and start the Flask API server:

```bash
pip install -r requirements.txt
python app.py
```

The Flask backend runs independently at `http://127.0.0.1:5000`.

### API Endpoints

#### `GET /api/health`
Returns server health status (`200 OK`).

#### `POST /api/generate-profile`
Validates and formats user profile JSON data.

**Request Body:**
```json
{
  "name": "Deepak M",
  "title": "Computer Science Student",
  "bio": "Passionate about technology and software development.",
  "image": "https://example.com/profile.jpg",
  "email": "deepak@example.com",
  "skills": ["Python", "Java", "React"],
  "socials": {
    "github": "https://github.com/deepak-m",
    "linkedin": "https://linkedin.com/in/deepak-m",
    "twitter": "",
    "website": ""
  }
}
```

**Success Response (`200 OK`):**
```json
{
  "success": true,
  "profile": {
    "name": "Deepak M",
    "title": "Computer Science Student",
    "bio": "Passionate about technology and software development.",
    "image": "https://example.com/profile.jpg",
    "email": "deepak@example.com",
    "skills": ["Python", "Java", "React"],
    "socials": {
      "github": "https://github.com/deepak-m",
      "linkedin": "https://linkedin.com/in/deepak-m"
    },
    "initials": "DM",
    "generatedAt": "2026-12-07T05:10:00+00:00"
  }
}
```

**Validation Error Response (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Please fix the highlighted validation errors.",
  "errors": {
    "email": "Please enter a valid email address."
  }
}
```

---

## 2. Frontend Setup (React + Vite)

Open a second terminal and navigate to the `frontend` folder:

```bash
cd user-profile-generator/frontend
npm install
npm run dev
```

The React frontend runs independently at `http://127.0.0.1:5173`.

> **Optional Environment Variable:** To point the frontend at a different backend URL, create `frontend/.env` with:
> ```env
> VITE_API_URL=http://127.0.0.1:5000
> ```

---

## Features Implemented

- **Live Profile Card Preview:** Card updates instantaneously as you type, including live avatar preview and automatic initials fallback if an image URL cannot be loaded.
- **Client & Server Validation:** Validates Full Name, Professional Title, Email Address, Profile Image URL, Short Bio, Skills, and optional Social Media URLs on both React and Flask.
- **Full CORS Integration:** Independent React (`:5173`) and Flask (`:5000`) servers communicating over JSON `POST` requests.
- **Reset & Sample Actions:** Quickly reset all form fields or load sample data for testing.
- **Download Profile Card:** Exports a high-resolution PNG image of the profile card directly in the browser.

