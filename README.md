# TurfBook — Hourly Turf Booking & Online Payment Platform

<img width="1912" height="970" alt="Screenshot 2026-12-26 000120" src="https://github.com/user-attachments/assets/536c8d6f-3864-4dd3-aada-4ef1de4fb017" />
<img width="1904" height="972" alt="Screenshot 2026-12-26 000140" src="https://github.com/user-attachments/assets/66fdb369-b398-40d7-b8d4-f50e8d48b702" />
<img width="1915" height="980" alt="Screenshot 2026-12-26 000206" src="https://github.com/user-attachments/assets/a0bdc7ee-a7a1-4e27-9d6b-381f06639a4a" />

TurfBook is a full-stack web application for discovering, booking, and paying for sports turfs by the hour across Bangladesh (Football 7v7, Futsal, Box Cricket, and Badminton).

## Problem

Booking sports turfs in Bangladesh typically relies on phone calls, Facebook messages, and manual cash/bKash coordination — leading to double-booked slots, unclear hourly pricing, and no-shows. TurfBook solves this with real-time hourly slot availability in Bangladesh time (`Asia/Dhaka`), database-enforced double-booking prevention, online payment via SSLCommerz, and dedicated dashboards for players, turf owners, and admins.

---

## Live Links

- **Frontend (Vercel):** https://turf-client-livid.vercel.app
- **Backend API (Render):** https://turf-server-e9xc.onrender.com
- **API Health Check:** https://turf-server-e9xc.onrender.com/api/health

> **Note:** The backend runs on Render's free tier and may take ~50 seconds to wake up on the first request after inactivity.

---

## Demo & Admin Accounts

All seeded demo accounts use the password: `password123`

| Role | Email | Notes |
| --- | --- | --- |
| **Admin** | `admin@turfbook.bd` | Full platform overview, user block/unblock, payment tracking |
| **Owner** | `owner@turfbook.bd` | Manage turfs, approve/decline paid requests, mark completed |
| **Player** | `tanvir@turfbook.bd` | Book slots, pay via SSLCommerz, cancel/delete, post reviews |
| **Blocked Player** | `sajid@turfbook.bd` | Refused at login and on all private API routes (`403`) |

---

## Roles & Features

### Public
- **Home (`/`)**: Hero search bar, featured turfs, how-it-works overview, and responsive navigation.
- **Browse Turfs (`/turfs`)**: Search by name/area/address, filter by sport, area, and hourly price range (৳), sort by featured/price/rating, and paginate.
- **Turf Details (`/turfs/[id]`)**: Venue details, opening hours, amenities, live hourly slot picker (Available / Booked / Past in `Asia/Dhaka` time), and player reviews.
- **Auth (`/login`, `/register`)**: Email/password login & registration (Player or Owner) with client + server validation, plus Google Sign-In.
- **Payment Result (`/payment/result`)**: Displays SSLCommerz payment outcome (`success`, `fail`, `cancel`) and booking summary.

### Player (`/player`, `/player/bookings`)
- Overview with booking stats, upcoming match card, and monthly activity chart.
- Book an open hourly slot and pay online via SSLCommerz sandbox.
- Pay pending bookings (within the 10-minute hold window), cancel active bookings, or delete unpaid cancelled bookings.
- Leave, edit, or delete a review after completing a booking at a turf (one review per player per turf).

### Turf Owner (`/owner`, `/owner/turfs`, `/owner/turfs/new`, `/owner/turfs/[id]/edit`, `/owner/requests`)
- Overview with active turfs, pending requests, confirmed bookings, and verified revenue.
- Add, edit, and soft-delete (`isActive: false`) owned turfs with live image URL preview and hourly rate/hours validation.
- Filter incoming booking requests by turf, date, and status; approve or decline `PAID` bookings, and mark `APPROVED` sessions as `COMPLETED`.

### Admin (`/admin`, `/admin/users`, `/admin/payments`)
- Platform-wide KPIs (total users, active turfs, bookings, verified revenue, and refund-due totals), revenue chart, booking status distribution, and recent signups.
- Search and filter users by role or status, and block/unblock accounts.
- Track all SSLCommerz transactions, including `PAID`, `REFUND_DUE`, `FAILED`, and `CANCELLED` payments.

---

## Business Rules

- **Double-booking prevention:** Enforced at the database level via a MongoDB partial unique index on `(turfId, date, startHour)` for active statuses (`PENDING`, `PAID`, `APPROVED`, `COMPLETED`).
- **10-minute hold:** Unpaid `PENDING` bookings expire automatically after 10 minutes, freeing the slot.
- **Time zone:** Past-slot checks use Bangladesh Standard Time (`Asia/Dhaka`).
- **Server-side pricing & validation:** Booking totals come from the database, and SSLCommerz callbacks (`success` and `ipn`) verify `val_id`, `tran_id`, `amount`, `currency === "BDT"`, and `VALID`/`VALIDATED` status with SSLCommerz's validator API before marking a booking `PAID`.
- **Refund tracking:** Declining or cancelling a paid booking (or receiving a late payment callback on an already-cancelled booking) marks the payment `REFUND_DUE`.
- **Access control:** Users only modify their own resources; owners only manage their own turfs; blocked users are refused on every authenticated endpoint.

---

## Tech Stack

- **Frontend (`turf-client`):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend (`turf-server`):** Express, TypeScript, MongoDB, Mongoose, Zod, `jsonwebtoken`, `bcryptjs`, `google-auth-library`
- **Payments & Auth:** SSLCommerz Sandbox Gateway & Validator API, Google Identity Services (ID token verification)
- **Hosting:** Vercel (`turf-client`), Render (`turf-server`), MongoDB Atlas

---

## Token Storage & Auth Architecture

- **Storage:** JWTs are stored in an **`httpOnly`, `sameSite: "lax"` cookie (`token`)**, so client-side JavaScript cannot read or exfiltrate the token via XSS.
- **Same-origin proxy:** `turf-client` rewrites `/api/*` to `turf-server` in `next.config.mjs`, keeping API calls and auth cookies on a single origin.
- **Per-request verification:** Auth middleware verifies the JWT and queries MongoDB for the user's current `role` and `isBlocked` status on every private request, so blocking a user takes effect immediately.

---

## Key Design Decision

**Database-level partial unique index + server-authoritative state transitions:** Instead of relying on application-level check-then-insert queries (which can race under concurrent requests), `Booking` enforces uniqueness with a MongoDB partial unique index (`status: { $in: ["PENDING", "PAID", "APPROVED", "COMPLETED"] }`). Cancelled slots are excluded from the index so they can be rebooked immediately, while concurrent attempts on the same open slot fail atomically with `11000` (`409 Conflict`).

---

## API Endpoints

| Area | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `/login`, `/google`, `/logout`; `GET /api/auth/me` |
| **Turfs** | `GET /api/turfs`, `GET /api/turfs/:id`, `GET /api/turfs/:id/slots`, `POST /api/turfs`, `PATCH /api/turfs/:id`, `DELETE /api/turfs/:id`, `GET /api/owner/turfs` |
| **Bookings** | `POST /api/bookings`, `GET /api/bookings`, `PATCH /api/bookings/:id/status`, `DELETE /api/bookings/:id`, `POST /api/bookings/:id/pay` |
| **Payments** | `POST /api/payments/success`, `/fail`, `/cancel`, `/ipn` |
| **Reviews** | `GET /api/reviews`, `POST /api/reviews`, `PATCH /api/reviews/:id`, `DELETE /api/reviews/:id` |
| **Stats & Admin** | `GET /api/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id`, `GET /api/admin/payments` |

---

## Local Setup

### 1. Backend (`turf-server`)

```bash
cd turf-server
npm install
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASS, GOOGLE_CLIENT_ID
npm run seed
npm run dev
```

### 2. Frontend (`turf-client`)

```bash
cd turf-client
npm install
```

Create `turf-client/.env.local`:

```env
API_SERVER_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your-google-client-id>
```

Then start the Next.js dev server:

```bash
npm run dev
```
