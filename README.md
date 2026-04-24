# Car Doctor Server

Express, JWT cookie authentication, and MongoDB Atlas API server supporting service discovery and booking workflows for **Car Doctor**.

## API Endpoints
- `GET /` & `GET /health` — Server greeting and health status
- `POST /jwt` & `POST /Logout` — HttpOnly JWT cookie authentication
- `GET /Services` & `GET /Services/:id` — Service catalog queries
- `GET /Booking` (authenticated), `POST /Booking`, `PATCH /Booking/:id`, `DELETE /Booking/:id` — Appointment CRUD
