# TaskLog — Full-Stack Task Management (MERN)

A JWT-authenticated task manager with file attachments (Cloudinary), email
notifications (Nodemailer), and live weather context (OpenWeatherMap).
Frontend ships with a distinctive "mission-log" dark UI — priority signal
bars, live status pulses, and monospace metadata — instead of a generic
dashboard template.

## Structure

```
task-management-mern/
├── backend/     Express + MongoDB API (JWT auth, task CRUD, integrations)
└── frontend/    React (Vite) SPA with the TaskLog design system
```

## Quick start

### Backend
```
cd backend
cp .env.example .env      # fill in Mongo URI, JWT secret, Cloudinary, email, weather keys
npm install
npm run dev                # http://localhost:5000
```

### Frontend
```
cd frontend
cp .env.example .env       # set VITE_API_URL if backend isn't on localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

## What's included

- **Auth**: register/login with bcrypt-hashed passwords, JWT bearer tokens, protected routes on both ends.
- **Tasks**: full CRUD, scoped per user, with status/priority enums, due dates, location, and optional file attachment.
- **Filtering & search**: status chips + free-text search + pagination-ready API (`page`, `limit`, `search`, `status`, `priority`, `startDate`, `endDate`).
- **Integrations**: Cloudinary file storage via multer, Nodemailer email on task create/complete, OpenWeatherMap badge per task location.
- **Design**: single `index.css` design system (CSS variables for color/type tokens) — no Tailwind build step required, easy to re-theme by editing the `:root` variables.

## Notes

- Weather, email, and Cloudinary calls fail silently (logged, not thrown) if their API keys are left blank in `.env`, so the core CRUD flow still works without every third-party key configured.
- Swap Nodemailer for Resend/SendGrid by replacing the transporter in `backend/utils/emailService.js`.
