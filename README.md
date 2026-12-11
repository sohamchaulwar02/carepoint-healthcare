# CarePoint — Doctor Appointment Booking System

A full-stack MERN application with Patient, Doctor and Admin roles. The UI uses React, Vite and Tailwind CSS; the API uses Express and Mongoose.

## Features
- Single login with role-aware dashboard redirects; patient and doctor registration.
- bcrypt password hashing, JWT authentication and server-side role authorization.
- Admin-seeded administrator; no public admin registration.
- Doctor profiles, approval workflow, specialty management and weekly availability.
- Patient doctor discovery, slot lookup, booking and cancellation.
- Doctor appointment list, filters, availability editor and status updates.
- Admin dashboard, doctor/patient management and all-appointment view.
- MongoDB unique partial index for active doctor/date/start-time bookings.
- Asia/Kolkata date/time handling, API health endpoint and centralized errors.

## Requirements
- Node.js 20+
- MongoDB 6+ (local or Atlas)

## Setup
1. Create a MongoDB database, then copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI`, a long random `JWT_SECRET`, and your admin credentials.
3. In `server/`: `npm install`
4. Run `npm run seed:admin` once. This creates the first admin and sample specialties.
5. Run `npm run dev` to start the API on port 5000.
6. Copy `client/.env.example` to `client/.env`.
7. In `client/`: `npm install` then `npm run dev`.
8. Open http://localhost:5173.

## Seeded admin
The seed script reads `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` from the server environment. Change the sample password before use. Run `npm run seed:admin` from the server folder.

## API
All endpoints are prefixed with `/api`. See the endpoint reference below.

| Area | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/register/doctor`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile` |
| Doctors | `GET /doctors`, `GET /doctors/:id`, `GET /doctors/:id/availability`, `GET /doctors/:id/slots?date=YYYY-MM-DD`, `GET/PUT /doctors/me/profile` |
| Availability | `PUT /availability/me` |
| Appointments | `POST /appointments`, `GET /appointments/my`, `GET /appointments/doctor`, `GET /appointments` (admin), `PUT /appointments/:id/cancel`, `PUT /appointments/:id/reschedule`, `PUT /appointments/:id/status` |
| Admin | `GET /admin/dashboard`, `/admin/doctors`, `/admin/patients`, `/admin/specialties` and corresponding management routes |

## Important implementation notes
- Active appointment uniqueness is enforced in MongoDB by a partial unique compound index on `{doctor, appointmentDate, startTime}` for statuses `Pending` and `Done`. A cancelled appointment releases its slot. Ensure MongoDB has built this index before accepting traffic.
- The unique index handles simultaneous booking attempts for the exact same start time. The API also validates the doctor's working day, leave dates, working hours, slot duration and past times.
- Date values are stored as `YYYY-MM-DD` and times as 24-hour `HH:mm` strings in Asia/Kolkata. The client sends dates without converting them through UTC.
- The first admin is created only by the seed script. Never expose admin registration publicly.
- Use HTTPS, secure token storage (prefer HttpOnly cookies for production), rate limiting, audit logs, email notifications and automated tests before production deployment.

## Notes / current scope
This is a runnable starter implementation with core workflows. It does not include payment processing, email/SMS notifications, calendar integrations, or automated test suites. Patient rescheduling is implemented through the API; the current UI exposes cancellation and new booking rather than a dedicated reschedule dialog.
