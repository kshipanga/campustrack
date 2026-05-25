# CampusTrack

Modern attendance tracking for educators. Stop wasting class time on paper registers.

**Built by:** Brenden Nambala & Kevin Shipanga
**Tech:** HTML, CSS, vanilla JavaScript · no backend (browser `localStorage`)

---

## Architecture

CampusTrack is structured as **two separate role-based portals**, following the iClicker / Top Hat pattern:

### Student world
- `student-login.html` — student sign in
- `student-signup.html` — student account creation
- `attend.html` — mark attendance using a session code
- `student-history.html` — view your own attendance record

### Lecturer world
- `lecturer-login.html` — lecturer sign in
- `lecturer-signup.html` — lecturer account creation
- `dashboard.html` — create sessions, track sign-ins
- `reports.html` — analytics, filters, CSV export

The home page (`index.html`) is a public landing with two clear path-cards. Users pick their role once and never see the other role's tools.

---

## Features

- **Role-separated portals** — students and lecturers have distinct flows
- **Role-aware navigation** — menu items adapt based on who's signed in
- **Student accounts** — signup with student number, name, email, password
- **Lecturer accounts** — signup with name, email, institution, password
- **5-minute session codes** — auto-expire to prevent late or fake check-ins
- **One sign-in per student** — duplicate attempts on the same session are rejected
- **Live attendee list** — see students checking in as it happens
- **Attendance history** — students can verify their own record
- **Reports with filters** — by date, by course, with bar-chart visualisation
- **CSV export** — one-click download for end-of-term reconciliation
- **Responsive** — works on phone, tablet, laptop

---

## Demo accounts

**Lecturer:** `demo@campustrack.app` · `demo1234`
**Student:** `202300123` · `demo1234`

---

## Running locally

```bash
python3 -m http.server 8000
```
Visit `http://localhost:8000`.

---

## Reset data

Open browser console (`F12` → Console), paste:
```js
localStorage.clear(); location.reload();
```
Demo data reseeds automatically.

---

## Brand palette

Inspired by professional healthcare-adjacent design systems:
- **Primary:** Deep forest green `#0F3D2E`
- **Secondary:** Mid green `#1A5D44`
- **Accent:** Mustard gold `#F5C242`
- **Background:** Warm cream `#F5F1E8`
- **Surfaces:** White `#FFFFFF`
