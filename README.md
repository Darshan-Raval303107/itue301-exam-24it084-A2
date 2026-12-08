# MediSlot — Clinic Appointment Booking System

A full-stack clinic appointment booking system built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Tech Stack

- **Frontend:** React (Vite), React Router DOM, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`, `cors`, `dotenv`
- **Database:** MongoDB (`medislot`)

---

## MongoDB Setup

- **Local MongoDB Compass Connection String:**
  ```
  mongodb://127.0.0.1:27017/medislot
  ```
- **Database Name:** `medislot`
- **Collections:** `users`, `doctors`, `appointments`

---

## Backend Run Steps

```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
npm run seed
npm start              # Or `npm run dev` for nodemon
```

Backend runs on `http://localhost:5000` (API base: `http://localhost:5000/api/v1`).

---

## Frontend Run Steps

```bash
cd frontend
npm install
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## Seed Login Accounts

All seed accounts use the password: **`Password@123`**

| Email | Role |
|---|---|
| `admin123@gmail.com` | `admin` |
| `doctor123@gmail.com` | `doctor` |
| `patient123@gmail.com` | `patient` |

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new `patient` account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List all doctors (cached with `X-Cache: HIT/MISS`) |
| `PATCH` | `/api/v1/doctors/:id` | `doctor` | Toggle doctor availability and clear doctors cache |
| `POST` | `/api/v1/appointments` | `patient` | Book an appointment (server computes fee, emits reminder event) |
| `GET` | `/api/v1/appointments/my` | `patient` | Get logged-in patient's appointments (newest first) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Authenticated owner | Cancel a `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Advance status one step (`booked -> checked-in -> in-consultation -> completed`) |

---

## Richardson Maturity Model

**Maturity Level:** **Level 2** (Resources + HTTP Verbs + Status Codes, without HATEOAS)

MediSlot models domain entities as URI resources (`/doctors`, `/appointments`, `/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed hypermedia control links (HATEOAS) for navigating next state transitions.

---

## Bundle-Size Comparison (Code Splitting)

| Build Configuration | Main JS Bundle Size | `DoctorPanel` Chunk Size |
|---|---|---|
| Before lazy loading | `___ kB` (gzip: `___ kB`) | — (bundled in main) |
| After lazy loading | `___ kB` (gzip: `___ kB`) | `___ kB` (gzip: `___ kB`) |

---

## Cache Timing (`GET /api/v1/doctors`)

| Trial | Cache `MISS` (ms) | Cache `HIT` (ms) |
|---|---|---|
| Trial 1 | `___ ms` | `___ ms` |
| Trial 2 | `___ ms` | `___ ms` |
| Trial 3 | `___ ms` | `___ ms` |
| **Average** | **`___ ms`** | **`___ ms`** |

**Interpretation:** Cache hits serve the serialized doctor list directly from in-memory `node-cache` in `___ ms` on average compared to `___ ms` for cache misses that query MongoDB, eliminating database round-trip latency on repeated reads.

---

## Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 instances behind a load balancer breaks in-memory state because `node-cache` is per-process—each instance would hold stale or inconsistent doctor availability—so it must be replaced with a shared **Redis** cache. Similarly, the in-process `EventEmitter` only fires on the instance handling the booking and loses pending reminders if that process crashes, requiring a durable message queue (**RabbitMQ**, **SQS**, or **BullMQ/Redis**). The `findOne` slot-clash check also introduces a race condition across instances when two requests arrive simultaneously, which should be prevented with a **unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` for non-cancelled appointments (or an atomic upsert/transaction). Together, these changes enforce **stateless service design**: no in-memory state lives inside the Node.js process, and all shared state is externalized to MongoDB, Redis, and a message broker.
