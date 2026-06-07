# HealthLink Frontend — Testing Guide

The frontend runs on `http://localhost:3000` and talks to the backend at
`http://localhost:5000/api` (configured in `.env.local`).

## Setup

```powershell
# Terminal 1 — backend (must be running + seeded)
cd backend
npm run seed      # if not already seeded
npm run dev       # http://localhost:5000

# Terminal 2 — frontend
cd frontend
npm install
npm run dev       # http://localhost:3000
```

Seeded logins (password `password123`): `admin@healthlink.com`,
`doctor1@healthlink.com` … `doctor15@…`, `patient1@healthlink.com` … `patient15@…`.

---

## Step 8 — Auth foundation, AuthContext, protected routing

### Manual (browser) test

1. Open `http://localhost:3000` → landing page with **Login** / **Register**.
2. **Register**: go to `/register`, create a patient (or doctor). You should see a success
   toast and be redirected to `/patient` (or `/doctor`).
3. **Logout** from the dashboard → redirected to `/login`.
4. **Login** with a seeded account:
   - `admin@healthlink.com` → lands on `/admin`
   - `doctor1@healthlink.com` → lands on `/doctor`
   - `patient1@healthlink.com` → lands on `/patient`
5. **Wrong password** → red error toast, stays on login.
6. **Protected routing**: while logged out, type `/admin` in the URL → bounced to `/login`.
7. **Role isolation**: while logged in as a patient, type `/admin` → bounced to `/patient`.
8. **Session persistence**: refresh the dashboard → you stay logged in (token restored).

### Automated middleware check (PowerShell, frontend running)

```powershell
function MW($url, $cookie) {
  $a = @('-s','-o','NUL','-w','%{http_code} %{redirect_url}','--max-redirs','0')
  if ($cookie) { $a += @('--cookie', $cookie) }
  $a += $url
  (& curl.exe @a) -join ''
}
MW 'http://localhost:3000/admin'                          # 307 -> /login
MW 'http://localhost:3000/admin'  'token=abc; role=patient' # 307 -> /patient
MW 'http://localhost:3000/login'  'token=abc; role=patient' # 307 -> /patient
MW 'http://localhost:3000/patient' 'token=abc; role=patient' # 200
MW 'http://localhost:3000/admin'  'token=abc; role=admin'  # 200
```

| Route | Cookie | Expected |
|-------|--------|----------|
| `/`, `/login`, `/register` | none | 200 |
| `/admin` `/doctor` `/patient` | none | 307 → `/login` |
| `/admin` | role=patient | 307 → `/patient` |
| `/login` | role=patient | 307 → `/patient` |
| `/patient` | role=patient | 200 |
| `/doctor` | role=admin | 307 → `/admin` |
| `/doctor` | role=doctor | 200 |

> Note: the token cookie is only **presence-checked** at the edge for routing; the JWT is
> properly verified by the backend on every API call.

---

## Step 9 — Role dashboards

Log in with a seeded account and walk each role. Watch for green success toasts and red error
toasts, the 🔔 notification bell (unread count updates), and status badges (amber/green/red/blue).

### Admin (`admin@healthlink.com`)
1. **Overview** — 4 stat cards (doctors, patients, appointments, pending).
2. **Doctors** — `+ Add Doctor` (fills a modal) → appears in table. Edit fee → updates. Delete →
   confirm dialog → row removed.
3. **Patients** — add / edit / delete the same way (age, gender, blood group, history).
4. **Appointments** — click **Manage** on a pending one → assign a doctor → **Confirm**
   (confirming with no doctor shows an error). Try **Reject** / **Mark completed**.

### Doctor (`doctor1@healthlink.com`)
1. **Appointments** — **Confirm**/**Reject** pending ones; on a confirmed one, **Start treatment**
   (jumps to Treatments) or **Complete**.
2. **Treatments** — **Manage** a treatment → add a checkup (date/notes/vitals), schedule a
   follow-up, then **Mark completed**.
3. **Prescriptions** — `+ New Prescription` → pick a confirmed/completed appointment, add one or
   more medication rows → create.
4. **Patients** — read-only list.

### Patient (`patient1@healthlink.com`)
1. **Book Appointment** — pick a doctor (or leave blank), date, time, reason → success toast →
   redirected to My Appointments (status `pending`).
2. **My Appointments** — see status update to `confirmed` after the admin/doctor acts.
3. **My Treatments / My Prescriptions** — read-only records appear after the doctor adds them.
4. **🔔 bell** — shows notifications for booking, confirmation, follow-up, prescription.

### Automated route check (both servers running)

```powershell
$base = "http://localhost:5000/api"
function Login($e){ (Invoke-RestMethod "$base/auth/login" -Method Post -Body (@{email=$e;password="password123"}|ConvertTo-Json) -ContentType "application/json") }
function PageStatus($path,$cookie){ (& curl.exe -s -o NUL -w '%{http_code}' --cookie $cookie "http://localhost:3000$path") }
$ac = "token=$((Login 'admin@healthlink.com').token); role=admin"
PageStatus '/admin/doctors' $ac     # expect 200
```

All 14 dashboard routes (4 admin, 5 doctor, 5 patient) should return **200** with the matching
role cookie.

> ⚠️ Windows tip: if a page shows stale content or 500s, make sure only **one** `next dev` is
> running. Killing `node` can leave a port in a lingering state for a minute — if `3000`/`5000`
> seem stuck, wait a moment or use a fresh port.
