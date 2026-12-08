# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (B.Tech. Semester 5, AY 2026–27)  
**University:** Charotar University of Science and Technology (CHARUSAT) — CSPIT / DEPSTAR  
**Exam Set:** Set B  
**Student Roll Number:** `24ce121` | **Batch:** `B2`

MediSlot replaces paper-based clinic registers with a full-stack web platform where patients can book and track appointments without double-booking conflicts, doctors can manage availability and advance visit stages, and frequently read doctor lists are served fast using in-memory caching while SMS reminders run asynchronously without blocking API responses.

---

## Key Features

- **Role-Based Authentication & Authorization:** JWT authentication (1-hour expiry, `{ id, role }`) with `bcrypt` password hashing, `authGuard`, and `authorize(...roles)`. Public registration always enforces the `patient` role.
- **Conflict-Free Slot Booking:** Server-side validation before DB queries, midnight UTC date normalization, and a MongoDB partial unique index on `{ doctorId, date, timeSlot }` (for active statuses) preventing concurrent double-bookings while allowing cancelled slots to be rebooked.
- **Dynamic Fee Calculation:** In-person consultations charge `consultationFee`; video consultations charge 80% rounded to the nearest rupee, derived during render on the frontend and enforced authoritatively on the backend.
- **Visit Lifecycle & Cancellation:** Forward-only clinical transitions (`booked → checked-in → in-consultation → completed`) for doctors and owner-only cancellation for `booked` appointments.
- **Code Splitting & Lazy Loading:** `DoctorPanel` is loaded dynamically via `React.lazy()` and `Suspense`, producing a separate Vite bundle chunk.
- **In-Memory Caching (`node-cache`):** Caches `GET /api/v1/doctors` for 60 seconds under key `doctors:all` with `X-Cache: MISS / HIT` headers and automatic invalidation on `PATCH /api/v1/doctors/:id`.
- **Event-Driven Background Reminders:** Custom `EventEmitter` triggers a non-blocking 2-second simulated SMS reminder on `appointment-booked` so `POST /api/v1/appointments` returns `201` immediately.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router DOM 6, CSS3
- **Backend:** Node.js, Express 4, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events` (`EventEmitter`)
- **Database:** MongoDB + Mongoose 8

---

## Project Folder Structure

```text
medislot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── utils/
│   │   ├── cache.js
│   │   └── constants.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── screenshots/
├── .env.example
├── .gitignore
├── MediSlot_Postman_Collection.json
├── README.md
└── 24ce121_SetB_Report.pdf
```

---

## Prerequisites

- Node.js (v18+ recommended; verified on v24.14.0)
- npm (verified on v11.9.0)
- MongoDB Community Server (verified on v8.2) or MongoDB Atlas URI
- Git

---

## Installation & Setup

### 1. MongoDB Configuration
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas connection string).

### 2. Environment Variables
Copy the `.env.example` files to `.env` (never commit `.env`):

**`backend/.env`:**
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
```

**`frontend/.env`:**
```env
VITE_API_URL=http://localhost:5000
```

### 3. Backend Setup, Seed & Start
```bash
cd backend
npm install
npm run seed        # Seeds 4 doctors (1 unavailable) + local demo patient & doctor accounts
npm start           # Starts Express API using node server.js on http://localhost:5000
```
*(Both `node server.js` and `npm start` are supported.)*

### 4. Frontend Setup & Start
```bash
cd frontend
npm install
npm run dev         # Starts Vite dev server on http://localhost:5173
```
To build and preview production bundle chunks:
```bash
npm run build
npm run preview
```

---

## Local Demo Accounts (Seeded by `scripts/seed.js`)

> These credentials are strictly for local examination/demo testing on a seeded database.

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| `patient` | `patient@medislot.com` | `Patient@123` | Can book, view, and cancel own appointments |
| `doctor` | `doctor@medislot.com` | `Doctor@123` | Assigned `role: 'doctor'` directly in MongoDB via seed script; accesses `/doctor` |

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, `role` always `'patient'`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue 1-hour JWT `{ id, role }` |
| `GET` | `/api/v1/doctors` | Public | List all doctors with fees (`node-cache` 60s TTL, `X-Cache`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate & book slot, compute fee, emit `appointment-booked` |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first, populated) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Move forward only: `booked → checked-in → in-consultation → completed` |

### Authentication Usage
Include the JWT returned by `/api/v1/auth/login` or `/api/v1/auth/register` on protected requests:
```http
Authorization: Bearer <token>
```

---

## Richardson Maturity Model Level

MediSlot reaches **Richardson Maturity Model Level 2** because it structures endpoints around distinct domain resources (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses explicit HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP response codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia navigation links.

---

## Task 2: Lazy Loading Bundle Size Evidence

Measured via `npm run build` (`vite build`):

| Build Configuration | Main JS Bundle | Main JS (Gzip) | DoctorPanel Chunk |
| --- | --- | --- | --- |
| Before Lazy Loading (static import) | `186.08 kB` (`index-DIx9AQz4.js`) | `59.59 kB` | None (bundled in main JS) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `183.62 kB` (`index-D_VI-aA4.js`) | `59.39 kB` | `3.95 kB` (`DoctorPanel-D1HLNjTR.js`, `1.57 kB` gzip) |

Under Chrome Slow 3G network emulation, `DoctorPanel-D1HLNjTR.js` (`1873 B` transferred, `461.0 ms`) was only downloaded when navigating to `/doctor` as an authenticated doctor.

---

## Task 5: Cache MISS / HIT Performance Measurements

Measured against `GET http://localhost:5000/api/v1/doctors` (cache invalidated via `PATCH /api/v1/doctors/:id` before each MISS):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `3.61` | `1.68` |
| 2 | `4.07` | `1.70` |
| 3 | `5.01` | `1.57` |
| **Average** | **`4.23 ms`** | **`1.65 ms`** |

**Analysis:** Serving `GET /api/v1/doctors` from `node-cache` skips the MongoDB query round-trip and Mongoose/BSON parsing, reducing average local response time by ~61% (`4.23 ms` down to `1.65 ms`) and protecting the database during morning rush traffic.

---

## Task 5(d): Multi-Instance Scaling Analysis

If three backend instances run behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating `doctors:all` on Instance 1 leaves stale data cached on Instances 2 and 3), and an in-process `EventEmitter` only notifies listeners in the originating process while losing pending 2-second reminders if that instance crashes. When two patients simultaneously book the same slot on different instances, application-level `findOne` checks can race, so MongoDB must enforce atomic uniqueness via the partial unique compound index `{ doctorId: 1, date: 1, timeSlot: 1 }` (throwing duplicate key error `11000` mapped to `409 Conflict`). To scale cleanly, replace `node-cache` with a shared distributed cache (**Redis**), replace in-process `EventEmitter` with a durable message broker/queue (**BullMQ/Redis** or **RabbitMQ**), and keep every Express server completely **stateless** (JWT auth + externalized cache, queue, and database state) so any instance can serve any request interchangeably.

---

## Screenshots & Evidence

- `screenshots/01_my_appointments.png` — Live Chrome screenshot of `MyAppointmentsPage` showing `AppointmentCard`s, status badges, `VIDEO` tag, `Cancel` button, and combined Status/Visit Type filters.
- Additional GUI captures for Postman (`201`, `409`, `X-Cache`), DevTools Slow 3G UI, and MongoDB Compass can be placed in `screenshots/` and re-embedded via `generate_report.py`.

---

## GitHub Repository

- **GitHub Username:** `meet-sudani`
- **Repository:** `https://github.com/meet-sudani/itue301-exam-24ce121-B2`
- **Final Commit SHA:** *(Updated upon final push)*
