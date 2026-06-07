# 🏥 HealthLink — Full-Stack Healthcare Appointment & Treatment Management System

> **Final Term Project** — Full Stack Programming Lab (BSSE-VI A)
> **Stack:** Next.js · Node.js · Express.js · MongoDB · JWT
> **Folder:** `Final_Term_Project_HLApp`

---

## 📌 Project Overview

Build a secure, role-based healthcare platform where **patients** book online appointments with **doctors**, and **admins** manage the entire clinical workflow. Once an appointment is confirmed and a doctor assigned, the patient enters a **continuous treatment cycle** with checkups, prescriptions, follow-ups, and automated email/mobile notifications.

**Three roles:** `Admin` · `Doctor` · `Patient`

---

## 🧱 Tech Stack & Architecture

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js (App Router), React, Tailwind CSS, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcrypt |
| Notifications | Nodemailer (email) + UI toast (mobile alert simulation) |
| Feedback | react-hot-toast |

### Folder Structure (frontend/backend separation)

```
Final_Term_Project_HLApp/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   ├── Patient.js
│   │   ├── Appointment.js
│   │   ├── Treatment.js
│   │   ├── Prescription.js
│   │   └── Notification.js
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   │   ├── auth.js          # verify JWT
│   │   └── role.js          # role-based guard
│   ├── utils/
│   │   ├── sendEmail.js
│   │   └── seed.js          # 15 doctors + 15 patients
│   ├── .env
│   └── server.js
└── frontend/
    ├── app/
    │   ├── (auth)/login, register
    │   ├── admin/
    │   ├── doctor/
    │   ├── patient/
    │   └── layout.js
    ├── components/          # reusable UI
    ├── lib/api.js           # Axios instance
    ├── context/AuthContext.js
    └── middleware.js        # protected routing
```

---

## 🗄️ Data Models (Mongoose Schemas)

**User** — `name, email (unique), password (hashed), role: ['admin','doctor','patient']`

**Doctor** — `userId(ref), name, specialization, email, phone, availability, fee`

**Patient** — `userId(ref), name, age, gender, phone, address, bloodGroup, medicalHistory[]`

**Appointment** — `patientId(ref), doctorId(ref), date, time, reason, status: ['pending','confirmed','rejected','completed']`

**Treatment** — `appointmentId(ref), patientId, doctorId, status, checkups[{date, notes, vitals}], followUps[{date, notes}]`

**Prescription** — `appointmentId(ref), patientId, doctorId, medications[{name, dosage, frequency, duration}], notes, date`

**Notification** — `userId(ref), type, message, isRead, createdAt`

---

## ✅ Feature Checklist (mapped to marks)

### I. Authentication System — **15 Marks**
- [ ] Registration (name, email, password, role)
- [ ] Password hashing with **bcrypt**
- [ ] Login with **JWT** token generation
- [ ] Protected dashboard routes
- [ ] Role-based access control (Admin / Doctor / Patient)
- [ ] Logout (token removal)
- [ ] Block unauthorized API access (middleware)

### II. Doctor & Patient Management (CRUD)
- [ ] Add / update / view / delete **doctors**
- [ ] Add / update / view / delete **patients**
- [ ] MongoDB schema models
- [ ] Assign doctors to patients
- [ ] Input validation on all fields
- [ ] **Seed ≥ 15 doctors and ≥ 15 patients**

### III. Appointment & Treatment Lifecycle
- [ ] Patients book appointments
- [ ] Admin/Doctor approve or reject
- [ ] Assign doctor to confirmed appointment
- [ ] Track treatment progress post-confirmation
- [ ] Follow-up visit history
- [ ] Physical checkup records
- [ ] Update treatment status per visit

### IV. Prescription & Medical Records
- [ ] Add prescriptions after consultation
- [ ] Store medication details & dosage schedule
- [ ] Patient medical history
- [ ] View previous treatment records
- [ ] Link prescriptions ↔ appointments

### V. Notification System
- [ ] Appointment confirmation notifications
- [ ] Medication reminders (schedule-based)
- [ ] Follow-up reminders
- [ ] **Email** notifications (Nodemailer)
- [ ] Mobile alert **simulation** (UI/API based)

### VI. Next.js Frontend
- [ ] Login & registration pages
- [ ] Role-based dashboards
- [ ] Appointment booking interface
- [ ] Treatment & prescription views
- [ ] Protected routing
- [ ] Reusable components
- [ ] API integration (Axios/Fetch)

### VII. UI Feedback System
- [ ] Success messages (booking/updates)
- [ ] Error handling messages
- [ ] Delete/update confirmations
- [ ] Toast / alert notifications

### VIII. Code Quality & Structure
- [ ] Clean, responsive UI
- [ ] frontend/backend separation
- [ ] Reusable components
- [ ] Readable, maintainable code
- [ ] Consistent naming conventions

---

## 🔌 API Endpoints

| Method | Route | Access | Purpose |
|--------|-------|--------|---------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login + JWT |
| GET | `/api/auth/me` | Auth | Current user |
| GET/POST | `/api/doctors` | Admin | List / create doctor |
| PUT/DELETE | `/api/doctors/:id` | Admin | Update / delete |
| GET/POST | `/api/patients` | Admin/Doctor | List / create patient |
| PUT/DELETE | `/api/patients/:id` | Admin | Update / delete |
| POST | `/api/appointments` | Patient | Book appointment |
| GET | `/api/appointments` | All (filtered) | View appointments |
| PUT | `/api/appointments/:id/status` | Admin/Doctor | Approve/reject/assign |
| POST/GET | `/api/treatments` | Doctor | Create / view treatment |
| PUT | `/api/treatments/:id` | Doctor | Add checkup/follow-up |
| POST/GET | `/api/prescriptions` | Doctor | Create / view |
| GET | `/api/notifications` | Auth | User notifications |

---

## 🎨 UI Design Guidelines

- **Theme:** clean medical aesthetic — primary `teal/emerald`, neutral grays, white cards.
- **Layout:** sidebar dashboard per role, responsive (mobile-first).
- **Components:** `Navbar`, `Sidebar`, `Card`, `Table`, `Modal`, `Button`, `InputField`, `Badge` (status), `Toast`.
- **Status badges:** pending = amber, confirmed = green, rejected = red, completed = blue.
- Use **react-hot-toast** for all feedback.

---

## 🚀 Build Order (recommended for Claude Code)

1. **Backend setup** — Express server, MongoDB connection, `.env`.
2. **Auth** — User model, register/login, JWT, bcrypt, auth + role middleware.
3. **Doctor & Patient** CRUD + **seed script (15 + 15)**.
4. **Appointments** — booking, approve/reject, assign doctor.
5. **Treatments** — checkups, follow-ups, status updates.
6. **Prescriptions** — linked to appointments.
7. **Notifications** — Nodemailer + in-app notifications.
8. **Frontend** — AuthContext, Axios instance, login/register, protected `middleware.js`.
9. **Role dashboards** — Admin, Doctor, Patient views.
10. **Polish** — toasts, confirmations, responsive styling.

---

## ⚙️ Environment Variables (`backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthlink
JWT_SECRET=your_super_secret_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
```

---

## 📦 Setup & Run

```bash
# Backend
cd backend
npm install
node utils/seed.js     # seed 15 doctors + 15 patients
npm run dev            # http://localhost:5000

# Frontend
cd frontend
npm install
npm run dev            # http://localhost:3000
```

---

## 📝 Submission Checklist

- [ ] Repo named `Full-Stack-Programming-Lab`
- [ ] Collaborator added: `sharifali.aulecturer@gmail.com`
- [ ] Code inside folder `Final_Term_Project_HLApp`
- [ ] Pushed to GitHub
- [ ] Word/PDF doc with **output screenshots** + **repo URL**
- [ ] Uploaded to GCR

---

## 💬 How to use this with Claude Code

Open this folder in VS Code, then prompt Claude Code:

> "Read `Final_Term_Project_HLApp.md` and scaffold the backend first: Express server, MongoDB connection, and the User model with JWT + bcrypt auth. Follow the build order in the file."

Then build module by module, checking off the feature checklist as you go.
