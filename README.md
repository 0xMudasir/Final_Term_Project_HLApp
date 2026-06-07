# 🏥 HealthLink — Healthcare Appointment & Treatment Management System

A secure, role-based, full-stack healthcare platform where **patients** book appointments with
**doctors**, and **admins** manage the clinical workflow. Once an appointment is confirmed and a
doctor assigned, the patient enters a continuous treatment cycle with checkups, prescriptions,
follow-ups, and email/in-app notifications.

> Final Term Project — Full Stack Programming Lab (BSSE-VI A)

**Roles:** `Admin` · `Doctor` · `Patient`

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS, Axios, react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| Notifications | Nodemailer (email) + in-app bell (mobile-alert simulation) |

---

## 📁 Project Structure

```
Final_Term_Project_HLApp/
├── backend/
│   ├── config/db.js            # Mongo connection
│   ├── models/                 # User, Doctor, Patient, Appointment, Treatment, Prescription, Notification
│   ├── controllers/            # auth, doctor, patient, appointment, treatment, prescription, notification
│   ├── routes/                 # one router per resource
│   ├── middleware/             # auth.js (verify JWT), role.js (RBAC guard)
│   ├── utils/                  # sendEmail, notify, generateToken, errorResponse, seed
│   ├── .env                    # environment variables
│   ├── server.js               # Express entry point
│   └── TESTING.md              # backend API test guide
└── frontend/
    ├── app/
    │   ├── (auth)/login, register
    │   ├── admin/  doctor/  patient/   # role dashboards (layout + pages)
    │   ├── layout.js  page.js  not-found.js
    │   └── globals.css
    ├── components/              # Sidebar, Navbar, NotificationBell, Card, Table, Modal, Badge, …
    ├── context/AuthContext.js   # session + login/register/logout
    ├── lib/api.js               # Axios instance (JWT interceptor)
    ├── middleware.js            # protected routing + role isolation
    └── TESTING.md               # frontend test guide
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ and a running MongoDB (local `mongodb://localhost:27017`).

### 1. Backend

```bash
cd backend
npm install
npm run seed        # seeds 1 admin + 15 doctors + 15 patients
npm run dev         # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev         # http://localhost:3000
```

Open **http://localhost:3000**.

### Seeded logins (password: `password123`)

| Role | Email |
|------|-------|
| Admin | `admin@healthlink.com` |
| Doctors | `doctor1@healthlink.com` … `doctor15@healthlink.com` |
| Patients | `patient1@healthlink.com` … `patient15@healthlink.com` |

---

## ⚙️ Environment Variables (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthlink
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
EMAIL_USER=your_email@gmail.com      # optional — emails are simulated (logged) until set
EMAIL_PASS=your_app_password         # Gmail app password
CLIENT_URL=http://localhost:3000
```

The frontend reads `NEXT_PUBLIC_API_URL` from `frontend/.env.local` (default
`http://localhost:5000/api`).

> **Emails:** with placeholder credentials, notifications are *simulated* and printed to the
> backend console (`📧 [SIMULATED EMAIL] …`). Set a real Gmail address + app password to send.

---

## ✨ Features

- **Authentication** — register, bcrypt-hashed passwords, JWT login, protected routes, role-based
  access control, logout, blocked unauthorized API access.
- **Doctor & Patient management** — full CRUD (admin), validation, seed of 15 + 15, linked login
  accounts created/removed with each profile.
- **Appointments** — patients book, admin/doctor approve/reject/complete, assign doctor, role-
  filtered views.
- **Treatments** — start from a confirmed appointment, record checkups (with vitals), schedule
  follow-ups, update status.
- **Prescriptions** — medications with dosage/frequency/duration, linked to appointments.
- **Notifications** — in-app bell (20s polling) + Nodemailer email on booking, confirmation,
  follow-up, and prescription.
- **UI** — teal/emerald medical theme, responsive sidebar dashboards, reusable components, toasts,
  status badges, confirmation dialogs.

---

## 🔌 API Endpoints

| Method | Route | Access |
|--------|-------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Auth |
| GET / POST | `/api/doctors` | GET: Auth · POST: Admin |
| GET / PUT / DELETE | `/api/doctors/:id` | GET: Auth · PUT/DELETE: Admin |
| GET / POST | `/api/patients` | Admin / Doctor |
| PUT / DELETE | `/api/patients/:id` | Admin |
| POST | `/api/appointments` | Patient |
| GET | `/api/appointments` | Auth (role-filtered) |
| PUT | `/api/appointments/:id/status` | Admin / Doctor |
| GET / POST | `/api/treatments` | GET: Auth (filtered) · POST: Doctor/Admin |
| GET / PUT | `/api/treatments/:id` | GET: Auth · PUT: Doctor/Admin |
| GET / POST | `/api/prescriptions` | GET: Auth (filtered) · POST: Doctor/Admin |
| GET | `/api/prescriptions/:id` | Auth |
| GET | `/api/notifications` | Auth |
| PUT | `/api/notifications/:id/read`, `/read-all` | Auth |

---

## 🧪 Testing

Step-by-step, copy-paste test guides:

- **Backend:** [backend/TESTING.md](backend/TESTING.md) — PowerShell/REST tests for every endpoint.
- **Frontend:** [frontend/TESTING.md](frontend/TESTING.md) — browser click-paths + a middleware check.

---

## 📝 Submission Checklist

- [ ] Repo named `Full-Stack-Programming-Lab`
- [ ] Collaborator added: `sharifali.aulecturer@gmail.com`
- [ ] Code inside folder `Final_Term_Project_HLApp`
- [ ] Pushed to GitHub
- [ ] Word/PDF doc with output screenshots + repo URL
- [ ] Uploaded to GCR
