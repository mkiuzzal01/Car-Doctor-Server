# Car Doctor Server

Express, JWT cookie authentication, and MongoDB Atlas API server supporting service discovery and booking workflows for **Car Doctor**.

## API Endpoints
- `GET /` & `GET /health` — Server greeting and health status
- `POST /jwt` & `POST /Logout` — HttpOnly JWT cookie authentication
- `GET /Services` & `GET /Services/:id` — Service catalog queries
- `GET /Booking` (authenticated), `POST /Booking`, `PATCH /Booking/:id`, `DELETE /Booking/:id` — Appointment CRUD

## Environment Setup
Copy `.env.example` to `.env` and configure:
- `DB_USER`, `DB_PASS` — MongoDB Atlas credentials
- `ACCESS_TOKEN_SECRET` — Secret key used to sign JWT cookies
- `CLIENT_URL` — Optional allowed frontend origin (defaults to `http://localhost:5173`)
- `PORT` — Listening port (defaults to `5000`)

## Deployment & Run Locally
Configured for Vercel via `vercel.json`.
```bash
npm install
npm start
```
