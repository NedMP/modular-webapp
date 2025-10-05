# Modular Webapp

A modular Node.js + React web application providing Google SSO authentication and role-based access control with a simple Admin and Hello module.

## Overview

This project provides:
- Google OAuth2 sign-in
- Express + Passport backend with session hardening
- React + Bootstrap frontend
- Role-based ACL (per module, read/write)
- Modular frontend structure (modules are pluggable)
- Simple admin dashboard to manage user permissions

It’s designed to run locally first, later deployable via Docker/CasaOS.

---

## Prerequisites

- Node.js 18+
- npm 9+
- Google Cloud account for OAuth setup

---

## Google OAuth Setup

1. Go to **[Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials)**
2. Create an **OAuth 2.0 Client ID**:
   - Type: **Web Application**
   - Authorized JavaScript origins:
     ```
     http://localhost:5173
     http://localhost:3000
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:3000/auth/google/callback
     ```
3. Copy the **Client ID** and **Client Secret**.

---

## Environment Configuration

Create a file at `server/.env`:

```
GOOGLE_CLIENT_ID=<from Google>
GOOGLE_CLIENT_SECRET=<from Google>
SESSION_SECRET=<generate a long random string>
BASE_URL=http://localhost:3000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
# Optional: enable when serving built frontend via Express
# SERVE_CLIENT=true
```

Generate a secure session secret:
```bash
openssl rand -base64 48
```

---

## Installation

```bash
# Clone the repo
git clone https://github.com/<yourusername>/modular-webapp.git
cd modular-webapp

# Install dependencies
cd server && npm install
cd ../client && npm install
```

---

## Running in Development

Start backend and frontend in parallel:

```bash
# Terminal 1 - backend
cd server
export CLIENT_URL=http://localhost:5173
npm run dev

# Terminal 2 - frontend
cd ../client
npm run dev
```

Visit:
```
http://localhost:5173
```

---

## Building and Serving the App (Production-style)

To bundle the React client and serve it from the Express server:

```bash
cd client
npm run build
cd ../server
export SERVE_CLIENT=true
unset CLIENT_URL
npm run dev
```

Then open:
```
http://localhost:3000
```

---

## Project Structure

```
modular-webapp/
├── client/           # React frontend (Vite)
│   ├── src/
│   │   ├── modules/  # App modules (Admin, Hello, etc.)
│   │   └── components/
│   └── vite.config.js
├── server/           # Express backend
│   ├── auth.js       # Google OAuth logic
│   ├── config.js     # Loads env vars
│   ├── index.js      # API + session hardening
│   ├── rbac.js       # Middleware for ACL enforcement
│   └── users.js      # In-memory user store
└── README.md
```

---

## Modules

- **Hello Module:** Shows logged-in user's name and accessible modules.
- **Admin Module:** Displays users and per-module read/write permissions.

ACLs persist only in memory during development. Add persistence via SQLite or JSON file before production use.

---

## Security Notes

- Sessions:
  - Secure, HTTP-only, sameSite=lax cookies
  - Session ID rotation on login (prevents fixation)
  - Rate limiting on `/auth/google*` endpoints
- Only allow CORS from `CLIENT_URL`
- Use `NODE_ENV=production` behind HTTPS so cookies become secure
- Rotate `SESSION_SECRET` periodically
- Never reuse Google OAuth client secret for sessions

---

## Source Control and Secrets

Ensure `.env` files are **never committed**.

Example `.gitignore` (included):

```
node_modules/
client/dist/
client/.vite/
client/.cache/
server/.env
client/.env
.DS_Store
.vscode/
.idea/
```

---

## Roadmap

- Add persistent storage (SQLite or JSON)
- Add terminal module integration (ttyd or wetty)
- Add Cloudflare Access + CasaOS containerization
- Add user role presets and module registry loader

---

## License

MIT License. See `LICENSE` file for details.
