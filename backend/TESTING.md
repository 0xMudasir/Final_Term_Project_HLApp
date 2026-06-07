# HealthLink Backend — Testing Guide

All commands are **PowerShell** (Windows). The server runs on `http://localhost:5000`.

## 0. One-time setup

```powershell
cd backend
npm install
npm run seed     # 1 admin + 15 doctors + 15 patients
npm run dev      # starts server on :5000
```

**Seeded logins** (password for everyone: `password123`):

| Role | Email |
|------|-------|
| Admin | `admin@healthlink.com` |
| Doctors | `doctor1@healthlink.com` … `doctor15@healthlink.com` |
| Patients | `patient1@healthlink.com` … `patient15@healthlink.com` |

### Helper: log in and store a token

```powershell
$base = "http://localhost:5000/api"
function Login($email) {
  (Invoke-RestMethod -Uri "$base/auth/login" -Method Post `
    -Body (@{ email=$email; password="password123" } | ConvertTo-Json) `
    -ContentType "application/json").token
}
$adminH   = @{ Authorization = "Bearer $(Login 'admin@healthlink.com')" }
$patientH = @{ Authorization = "Bearer $(Login 'patient1@healthlink.com')" }
$doctorH  = @{ Authorization = "Bearer $(Login 'doctor1@healthlink.com')" }
```

---

## Step 1–2 — Auth (JWT + bcrypt)

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:5000/"

# Register a new patient
$reg = Invoke-RestMethod -Uri "$base/auth/register" -Method Post `
  -Body (@{ name="New User"; email="new@test.com"; password="secret123"; role="patient" } | ConvertTo-Json) `
  -ContentType "application/json"
$reg.token

# Login
$login = Invoke-RestMethod -Uri "$base/auth/login" -Method Post `
  -Body (@{ email="new@test.com"; password="secret123" } | ConvertTo-Json) `
  -ContentType "application/json"

# Current user (requires token)
Invoke-RestMethod -Uri "$base/auth/me" -Headers @{ Authorization = "Bearer $($login.token)" }
```

| Test | Expected |
|------|----------|
| Register | 201 + token |
| Login | 200 + token |
| `/auth/me` with token | 200, returns user (no password) |
| Login wrong password | 401 |
| Register duplicate email | 409 |
| `/auth/me` without token | 401 |

---

## Step 3 — Doctor & Patient CRUD

```powershell
# List doctors (any authenticated user)
(Invoke-RestMethod -Uri "$base/doctors" -Headers $patientH).count   # 15

# Create a doctor (admin only) — also creates a login account
$newDoc = @{ name="Dr. Test"; email="newdoc@test.com"; password="password123";
             specialization="Cardiology"; phone="03001234567"; fee=1500; availability=@("Mon","Wed") } | ConvertTo-Json
$created = Invoke-RestMethod -Uri "$base/doctors" -Method Post -Headers $adminH -Body $newDoc -ContentType "application/json"
$docId = $created.doctor._id

# Update doctor
Invoke-RestMethod -Uri "$base/doctors/$docId" -Method Put -Headers $adminH `
  -Body (@{ fee=2222 } | ConvertTo-Json) -ContentType "application/json"

# Delete doctor (also removes the linked login account)
Invoke-RestMethod -Uri "$base/doctors/$docId" -Method Delete -Headers $adminH

# List patients (admin / doctor only)
(Invoke-RestMethod -Uri "$base/patients" -Headers $adminH).count    # 15
```

| Test | Expected |
|------|----------|
| GET `/doctors` (admin or patient) | 200, count 15 |
| GET `/patients` as patient | 403 |
| POST `/doctors` as patient | 403 |
| POST `/doctors` as admin | 201 |
| PUT `/doctors/:id` | 200, updated |
| POST `/doctors` duplicate email | 409 |
| POST `/doctors` missing fields | 400 |
| DELETE `/doctors/:id` | 200, linked login removed |

---

## Step 4 — Appointments

```powershell
# Patient books (doctor optional — admin can assign later)
$appt = (Invoke-RestMethod -Uri "$base/appointments" -Method Post -Headers $patientH `
  -Body (@{ date="2026-06-10"; time="10:00"; reason="Persistent headache" } | ConvertTo-Json) `
  -ContentType "application/json").appointment
$apptId = $appt._id      # status = pending

# Admin assigns a doctor + confirms
$doctor1 = (Invoke-RestMethod -Uri "$base/doctors" -Headers $adminH).doctors |
           Where-Object { $_.email -eq 'doctor1@healthlink.com' }
Invoke-RestMethod -Uri "$base/appointments/$apptId/status" -Method Put -Headers $adminH `
  -Body (@{ status="confirmed"; doctorId=$doctor1._id } | ConvertTo-Json) -ContentType "application/json"

# Role-filtered lists
(Invoke-RestMethod -Uri "$base/appointments" -Headers $patientH).count   # patient: own
(Invoke-RestMethod -Uri "$base/appointments" -Headers $doctorH).count    # doctor: assigned
(Invoke-RestMethod -Uri "$base/appointments" -Headers $adminH).count     # admin: all

# Assigned doctor marks completed
Invoke-RestMethod -Uri "$base/appointments/$apptId/status" -Method Put -Headers $doctorH `
  -Body (@{ status="completed" } | ConvertTo-Json) -ContentType "application/json"
```

| Test | Expected |
|------|----------|
| Patient books | 201, status `pending` |
| Admin/doctor books | 403 (patient-only) |
| Confirm with no doctor assigned | 400 |
| Admin assigns doctor + confirms | 200, status `confirmed` |
| Patient sees own / doctor sees assigned / admin sees all | filtered counts |
| Other doctor manages someone else's appointment | 403 |
| Assigned doctor marks completed | 200, status `completed` |
| Book with invalid doctorId | 404 |
| Book missing date/time | 400 |

---

## Step 5 — Treatments (checkups, follow-ups, status)

A treatment can only be created for a **confirmed** appointment, by its **assigned doctor** (or admin).

```powershell
# Setup: patient books, admin assigns doctor1 + confirms
$apptId = (Invoke-RestMethod "$base/appointments" -Method Post -Headers $patientH `
  -Body (@{ date="2026-07-01"; time="09:00"; reason="Checkup" } | ConvertTo-Json) -ContentType "application/json").appointment._id
$doctor1 = (Invoke-RestMethod "$base/doctors" -Headers $adminH).doctors | ? { $_.email -eq 'doctor1@healthlink.com' }
Invoke-RestMethod "$base/appointments/$apptId/status" -Method Put -Headers $adminH `
  -Body (@{ status="confirmed"; doctorId=$doctor1._id } | ConvertTo-Json) -ContentType "application/json"

# Doctor creates the treatment record
$trId = (Invoke-RestMethod "$base/treatments" -Method Post -Headers $doctorH `
  -Body (@{ appointmentId=$apptId } | ConvertTo-Json) -ContentType "application/json").treatment._id

# Add a checkup (with vitals)
Invoke-RestMethod "$base/treatments/$trId" -Method Put -Headers $doctorH `
  -Body (@{ checkup=@{ date="2026-07-01"; notes="Patient stable"; vitals="BP 120/80, Temp 98.6F" } } | ConvertTo-Json) -ContentType "application/json"

# Add a follow-up
Invoke-RestMethod "$base/treatments/$trId" -Method Put -Headers $doctorH `
  -Body (@{ followUp=@{ date="2026-07-15"; notes="Review blood test" } } | ConvertTo-Json) -ContentType "application/json"

# Mark treatment completed
Invoke-RestMethod "$base/treatments/$trId" -Method Put -Headers $doctorH `
  -Body (@{ status="completed" } | ConvertTo-Json) -ContentType "application/json"

# Views (patient: own, doctor: own, admin: all)
(Invoke-RestMethod "$base/treatments" -Headers $patientH).count
(Invoke-RestMethod "$base/treatments" -Headers $doctorH).count
(Invoke-RestMethod "$base/treatments" -Headers $adminH).count
```

| Test | Expected |
|------|----------|
| Create treatment on non-confirmed appointment | 400 |
| Create treatment for an appointment not assigned to you | 403 |
| Doctor creates treatment | 201, status `ongoing` |
| Duplicate treatment for same appointment | 409 |
| Add checkup (date + notes + vitals) | 200, `checkups` grows |
| Add follow-up | 200, `followUps` grows |
| Another doctor updates this treatment | 403 |
| Mark completed | 200, status `completed` |
| Add checkup without date | 400 |

---

## Step 6 — Prescriptions

Prescriptions are added by the assigned **doctor** to a **confirmed/completed** appointment. Each must have at least one medication.

```powershell
# Setup: book -> assign doctor1 -> confirm (reuse $apptId from a confirmed appointment)
$apptId = (Invoke-RestMethod "$base/appointments" -Method Post -Headers $patientH `
  -Body (@{ date="2026-08-01"; time="14:00"; reason="Flu" } | ConvertTo-Json) -ContentType "application/json").appointment._id
$doctor1 = (Invoke-RestMethod "$base/doctors" -Headers $adminH).doctors | ? { $_.email -eq 'doctor1@healthlink.com' }
Invoke-RestMethod "$base/appointments/$apptId/status" -Method Put -Headers $adminH `
  -Body (@{ status="confirmed"; doctorId=$doctor1._id } | ConvertTo-Json) -ContentType "application/json"

# Create a prescription with two medications
$body = @{ appointmentId=$apptId; notes="Rest and hydrate"; medications=@(
  @{ name="Paracetamol"; dosage="500mg"; frequency="Twice a day"; duration="5 days" },
  @{ name="Vitamin C";   dosage="1000mg"; frequency="Once a day";  duration="10 days" }
) } | ConvertTo-Json -Depth 5
$presId = (Invoke-RestMethod "$base/prescriptions" -Method Post -Headers $doctorH -Body $body -ContentType "application/json").prescription._id

# Views
(Invoke-RestMethod "$base/prescriptions" -Headers $patientH).count                       # patient: own
(Invoke-RestMethod "$base/prescriptions?appointmentId=$apptId" -Headers $patientH).count  # filter by appointment
Invoke-RestMethod "$base/prescriptions/$presId" -Headers $patientH                        # single
(Invoke-RestMethod "$base/prescriptions" -Headers $adminH).count                          # admin: all
```

| Test | Expected |
|------|----------|
| Prescribe on pending appointment | 400 |
| Prescribe with no medications | 400 |
| Prescribe for appointment not assigned to you | 403 |
| Doctor creates prescription | 201, medications stored |
| Patient views own | 200, own only |
| Filter by `appointmentId` | 200, filtered |
| Get single by id | 200 |
| Patient tries to create | 403 |

---

## Step 7 — Notifications (in-app + email)

Notifications are created automatically by other actions. Emails are **simulated** (logged to the
server console) until you set real `EMAIL_USER` / `EMAIL_PASS` (Gmail app password) in `.env`.

Triggers:
- Patient **books** → "request submitted" notification
- Admin/doctor **confirms / rejects / completes** → status notification to patient
- Doctor adds a **follow-up** → follow-up notification to patient
- Doctor adds a **prescription** → medication notification to patient

```powershell
# Use a fresh patient so the inbox is easy to read
$patientH = @{ Authorization = "Bearer $(Login 'patient4@healthlink.com')" }

# 1. Book -> generates a notification
$apptId = (Invoke-RestMethod "$base/appointments" -Method Post -Headers $patientH `
  -Body (@{ date="2026-09-01"; time="11:00"; reason="Cough" } | ConvertTo-Json) -ContentType "application/json").appointment._id

# 2. Read the inbox (newest first) + unread count
Invoke-RestMethod "$base/notifications" -Headers $patientH

# 3. Confirm the appointment (admin) -> another notification appears for the patient
$doctor1 = (Invoke-RestMethod "$base/doctors" -Headers $adminH).doctors | ? { $_.email -eq 'doctor1@healthlink.com' }
Invoke-RestMethod "$base/appointments/$apptId/status" -Method Put -Headers $adminH `
  -Body (@{ status="confirmed"; doctorId=$doctor1._id } | ConvertTo-Json) -ContentType "application/json"

# 4. Mark one as read, then mark all as read
$firstId = (Invoke-RestMethod "$base/notifications" -Headers $patientH).notifications[0]._id
Invoke-RestMethod "$base/notifications/$firstId/read" -Method Put -Headers $patientH
Invoke-RestMethod "$base/notifications/read-all" -Method Put -Headers $patientH
```

> Watch the **server console** (the `npm run dev` window) — you'll see `📧 [SIMULATED EMAIL] ...`
> lines for every notification. With real Gmail credentials these become actual emails.

| Test | Expected |
|------|----------|
| Book appointment | inbox gets an `appointment` notification, `unread` +1 |
| Confirm/reject/complete | patient gets a status notification |
| Add follow-up | patient gets a `followup` notification |
| Add prescription | patient gets a `prescription` notification |
| `PUT /notifications/:id/read` | that one becomes read, `unread` drops |
| `PUT /notifications/read-all` | `unread` becomes 0 |
| Email | `📧 [SIMULATED EMAIL]` logged (or real email if SMTP configured) |
