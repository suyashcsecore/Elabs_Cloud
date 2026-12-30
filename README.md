# E Labs - KIIT EventHub, ChitChat & Flashback

The official student-led technology society platform for **Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar**.  
E Labs combines event registration, live QR attendance check-in, cryptographic certificate verification, a KIIT-exclusive student social network (**ChitChat**), and an interactive event archive (**Flashback**).

---

## Key Features

### 1. EventHub (Events & Registrations)
- **Explore & Filter Events:** Browse upcoming workshops, 24-hour hackathons, tech talks, and seminars with live category filtering and search.
- **Atomic Seat Reservations:** Row-locked PostgreSQL transactions (`FOR UPDATE`) prevent overbooking and duplicate registrations.
- **Custom Event Cover Images:** Organizers and admins can upload custom cover images directly from their device.
- **Role-Based Dashboards:**
  - **Student:** Register/cancel seats, view **My Registrations**, **Check-In**, and **My Certificates**.
  - **Organizer:** Create, edit, publish events, open **Live Event Rooms**, rotate QR tokens, and issue participation certificates.
  - **Admin:** Full system oversight, analytics, event approvals, and user management.

### 2. Live QR Check-In & Certificates
- **Multi-Mode Check-In (`/scan`):**
  - Live camera QR scanning (laptop webcam + mobile front/back camera switcher).
  - Upload QR code image/screenshot from device.
  - Manual **Event ID (UUID)** + **Room Attendance Token** entry.
- **Duplicate Prevention:** Transactional checks ensure attendance can only be marked once per student per event.
- **Cryptographic Certificates:** Printable/downloadable certificates with public verification links (`/verify/:code`).

### 3. ChitChat (`/chitchat`)
- **KIIT-Exclusive Social Feed:** Posts, stories, media uploads, likes, and real-time messaging.
- **Strict Institutional Access:** Restricted to verified `@kiit.ac.in` roll-number accounts via Clerk SSO.

### 4. Flashback (`/flashback`)
- **Curated Event Archive:** Visual showcase of past flagship E Labs events including *IoTronix*, *Hack the IoT*, *MATLAB & Simulink Workshop*, *Concept to Career*, *Cyber Doom*, *Bot Burnout*, *MBA Heist*, and *Error 404 (ISRO × ELabs)*.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Motion, Lucide Icons, Clerk React, Redux Toolkit, `html5-qrcode`
- **EventHub Backend:** Node.js, Express, PostgreSQL (Neon), Zod, JWT, `bcrypt`
- **ChitChat Backend:** Node.js, Express, MongoDB Atlas, Clerk Express, ImageKit, Inngest

---

## Project Structure

```text
ELabs_Registration_System/
├── backend/                 # EventHub Express + PostgreSQL API
├── database/                # SQL migrations
├── frontend/                # React + Vite frontend (EventHub, Flashback, ChitChat)
└── tests/                   # Acceptance tests
```

---

## Local Setup

### 1. Environment Variables
Create `.env` files in `backend/` and `frontend/` using your own local/cloud keys (never commit `.env` files):

**`backend/.env`**
```env
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
JWT_SECRET=<your_jwt_secret>
CLIENT_URL=http://localhost:5173
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=<your_clerk_publishable_key>
```

### 2. Install & Run

**EventHub Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev -- --host
```

### Optional Email and Certificate Workflows

The EventHub backend includes PDF certificate delivery, certificate history and revocation, and registration and event reminders. The existing frontend continues to use its current certificate screens.

Apply `npm run db:migrate:mail` from `backend/` against the intended database after its base EventHub migrations. This applies only the additive mail migrations. Set `CERTIFICATE_WORKFLOWS_ENABLED=true` to enable template issuance, history, and revocation. The mail worker runs in the persistent backend process. Its delivery flags default to off.

Use the settings in `backend/.env.example` to configure a sender, an HTTPS portal URL, and a test inbox. Keep real delivery disabled until the test inbox and recipient queues have been verified.

---

## License

Built for **E Labs · KIIT University, Bhubaneswar**.
