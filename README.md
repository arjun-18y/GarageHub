# GarageHub

GarageHub is a full-stack Garage Management System with 3 roles:
- `client`
- `admin`
- `mechanic`

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt
- Validation: express-validator

## Quick Start (Run Locally)

### 1. Clone and open project
```bash
git clone <your-repo-url>
cd GarageHub
```

### 2. Start backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Set these values in `backend/.env`:
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL` (usually `http://localhost:5173`)

### 3. Start frontend (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set in `frontend/.env`:
- `VITE_API_BASE_URL=http://localhost:5000`

### 4. Open app
- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/health`

## Demo Data (Optional)

Seed sample users/data:
```bash
cd backend
npm run seed
```

Seeded accounts:
- `admin@garagehub.com / Password123`
- `mechanic@garagehub.com / Password123`
- `client@garagehub.com / Password123`

Clear all data:
```bash
cd backend
npm run clean
```

## How To Use The App

### Client flow
1. Signup/Login as `client`.
2. Go to `Profile` to update name/phone if needed.
3. Add vehicle in `Vehicles`.
4. Book service in `Book Service`:
   - select vehicle
   - select service(s) from list
   - optionally add special request
5. Track status in `Service History`.
6. Use job-level feedback in `Service History` after completion (5-star + review).
7. Check charges and pay in `Bills` (`Pending` and `Paid` sections).
8. Chat with admin in `Chat`.

### Admin flow
1. Login as `admin`.
2. In `Jobs`:
   - accept/decline job
   - assign mechanic
   - set labor cost
   - generate bill
   - use filters (status, assignment, mechanic, service, search)
3. Manage stock in `Inventory`.
4. Review KPIs in `Dashboard` and charts in `Reports`.
5. View customer ratings in `Feedback`.
6. Chat with clients in `Chat`.

### Mechanic flow
1. Login as `mechanic`.
2. Open `Assigned Jobs`.
3. Update job status (`in_progress`, `awaiting_parts`, `completed`).
4. Add spare parts used (quantity + part).
5. Update availability on mechanic dashboard (`on_work`, `free`, `on_leave`).

## Billing Rules
- Service cost is calculated from predefined service price map.
- Labor cost is set by admin (default UI value: `500`).
- Spare parts cost comes from mechanic-added parts.
- GST is fixed at `18%`.
- Total = service cost + labor + spare parts + GST.

## Main API Groups
- `/api/auth`
- `/api/users`
- `/api/vehicles`
- `/api/jobs`
- `/api/inventory`
- `/api/billing`
- `/api/feedback`
- `/api/chat`

## Common Issues
- `Unauthorized` errors: login again and ensure token is present.
- Empty app data: you may have run `npm run clean`; create users again or reseed.
- Frontend not connecting to backend: verify `VITE_API_BASE_URL` and backend `CLIENT_URL`.

## Deploy (Render)
- Deploy backend as Web Service from `backend/`.
- Deploy frontend as Static Site from `frontend/`.
- Add rewrite rule `/* -> /index.html` for frontend routes.
