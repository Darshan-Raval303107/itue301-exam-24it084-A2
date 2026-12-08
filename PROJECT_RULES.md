# MediSlot — Project Rules & Source of Truth

This document is the single source of truth for the **MediSlot Clinic Appointment Booking System**. All code, configuration, and architecture decisions must strictly follow these rules.

---

## 1. Tech Stack

- **Frontend:** React (Vite)
- **Backend:** Express.js (Node.js)
- **Database:** MongoDB with Mongoose (no other database)
- **Backend Libraries:**
  - `jsonwebtoken` (authentication)
  - `bcrypt` (password hashing)
  - `node-cache` (in-memory caching)
  - Node.js `EventEmitter` (in-process event handling)
  - `cors`
  - `dotenv`

---

## 2. User Roles

- `patient`
- `doctor`
- `admin`

---

## 3. Database Collections (Exact Model/Collection Names)

- `User`
- `Doctor`
- `Appointment`

---

## 4. Business Rules

### Allowed Time Slots
Only the following time slots are permitted:
- `09:00`
- `09:30`
- `10:00`
- `10:30`
- `11:00`
- `11:30`
- `12:00`
- `12:30`

### Consultation Fee Rule
- **In-person / clinic visit:** Doctor's `consultationFee`.
- **Video visit:** 80% of the doctor's `consultationFee`, rounded to the nearest rupee (e.g., `500` → `400`).

### Appointment Status Flow (Forward Only)
```
booked -> checked-in -> in-consultation -> completed
```
- Transitions must move forward only along this sequence.
- `cancelled` is **only** allowed from `booked`.

---

## 5. Environment Variables

### Backend (`backend/.env`)
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_jwt_secret_here
PORT=5000
```
- Always commit `backend/.env.example`.
- **Never** commit the real `.env` file.

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 6. API Conventions

- All API routes must be mounted under `/api/v1/`.
- Error responses must always be JSON in the following format with **no stack traces**:
  ```json
  {
    "success": false,
    "message": "Error description"
  }
  ```

---

## 7. Seed Accounts

Password for all seed accounts: `Password@123`

| Email | Role |
|---|---|
| `admin123@gmail.com` | `admin` |
| `doctor123@gmail.com` | `doctor` |
| `patient123@gmail.com` | `patient` |

---

## 8. Code Style & Engineering Guidelines

- Keep code **clean**, **well-commented**, and **simple enough to explain every line in a viva**.
- **Do not over-engineer.** Prefer straightforward, readable implementations over complex abstractions.
