# ELabs - KIIT EventHub, ChitChat & Flashback

## Existing ELabs deployment

See docker.env.example for the available settings. Use only one database mode.

Use DATABASE_URL in backend/.env for Node or .env.docker for the container API.
Set DB_SSL to match your database, FRONTEND_URL to your frontend origin,
and JWT_SECRET (ELABS_JWT_SECRET for Compose) to a private random secret.
Use HTTPS and NODE_ENV=production for public deployment. The Docker web
client uses same-origin /api. Apply missing numbered migrations through 014
in order. Never run schema.sql on a populated database.

For the original ELabs Compose database, start elabs-postgres first.
Set EXISTING_DB_PASSWORD in .env.docker. On Windows the launcher detects the
network. For multiple networks or Linux set ELABS_EXISTING_NETWORK explicitly
using docker inspect elabs-postgres. Leave DATABASE_URL unset.
Start-Docker.cmd selects compose.existing.yaml automatically. On Linux add
-f compose.existing.yaml after -f compose.docker.yaml in the commands below.
This uses elabs_user and elabs_registration_db on the internal port 5432.
The isolated volume is retained. For older standalone volumes initialized
with elabs as both username and database, set POSTGRES_USER=elabs and
POSTGRES_DB=elabs in .env.docker. Keep credentials outside Git.

## Run locally with Docker

Install Docker Desktop with Linux containers and Docker Compose v2.
On Windows double-click **Start-Docker.cmd**. It generates a private
.env.docker on first use. Keep that file for future starts.

On macOS or Linux, create .env.docker with separate random values for
ELABS_DB_PASSWORD and ELABS_JWT_SECRET. Use the following commands in the
repository root:

~~~sh
docker compose --env-file .env.docker -f compose.docker.yaml up -d --build --wait
docker compose --env-file .env.docker -f compose.docker.yaml logs --tail 50 api
docker compose --env-file .env.docker -f compose.docker.yaml down
~~~

Open http://localhost:8080 and check http://localhost:8080/health.
Use the explicit compose.docker.yaml file. The original docker-compose.yml
is a separate development setup. The isolated database starts empty and
runs numbered SQL migrations on first initialization only. Apply later
migrations manually to existing volumes. The down command retains data.
This local stack does not copy host credentials, student records or Gmail
settings. Email delivery is disabled. An optional VITE_CLERK_PUBLISHABLE_KEY
in .env.docker sets the frontend login project at build time.


The official student-led technology society platform for **Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar**.  
ELabs combines event registration, live QR attendance check-in, cryptographic certificate verification, a KIIT-exclusive student social network (**ChitChat**), and an interactive event archive (**Flashback**).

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
- **Curated Event Archive:** Visual showcase of past flagship ELabs events including *IoTronix*, *Hack the IoT*, *MATLAB & Simulink Workshop*, *Concept to Career*, *Cyber Doom*, *Bot Burnout*, *MBA Heist*, and *Error 404 (ISRO Ã— ELabs)*.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Motion, Lucide Icons, Clerk React, Redux Toolkit, `html5-qrcode`
- **EventHub Backend:** Node.js, Express, PostgreSQL (Neon), Zod, JWT, `bcrypt`
- **ChitChat Backend:** Node.js, Express, MongoDB Atlas, Clerk Express, ImageKit, Inngest

---

## Project Structure

```text
ELabs_Registration_System/
â”œâ”€â”€ backend/                 # EventHub Express + PostgreSQL API
â”œâ”€â”€ database/                # SQL migrations
â”œâ”€â”€ frontend/                # React + Vite frontend (EventHub, Flashback, ChitChat)
â””â”€â”€ tests/                   # Acceptance tests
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

---

## License

Built for **ELabs Â· KIIT University, Bhubaneswar**.
