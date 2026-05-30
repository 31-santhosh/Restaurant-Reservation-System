# Restaurant Reservation API — Python Backend

A complete rewrite of the original Node.js/Express backend in **Python** using **FastAPI** and **psycopg2**.

---

## Tech Stack

| Layer       | Original (JS)     | Python Replacement  |
|-------------|-------------------|---------------------|
| Framework   | Express.js        | FastAPI             |
| DB Driver   | pg (node-postgres) | psycopg2-binary    |
| JWT         | jsonwebtoken      | python-jose         |
| Config      | dotenv            | python-dotenv       |
| Server      | Node.js           | Uvicorn (ASGI)      |

---

## Project Structure

```
python-backend/
├── main.py                      # App entry point
├── requirements.txt             # Python dependencies
├── .env                         # Environment variables
├── config/
│   └── db.py                    # DB connection, pool, init_db()
├── services/
│   ├── auth_service.py          # User CRUD + login
│   ├── reservation_service.py   # Reservation logic
│   └── table_service.py         # Table / restaurant queries
├── middlewares/
│   └── auth_middleware.py       # JWT creation + FastAPI dependencies
└── routes/
    ├── auth_routes.py           # POST /auth/login, /auth/register
    ├── table_routes.py          # GET /tables, /tables/restaurants, /tables/available
    ├── user_routes.py           # GET/POST/PUT/DELETE /user/...
    └── admin_routes.py          # GET/DELETE /admin/...
```

---

## Setup

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure environment

Edit `.env` (already included):

```env
PG_HOST=localhost
PG_PORT=6769
PG_DATABASE=restaurant_reservation
PG_USER=postgres
PG_PASSWORD=deadsec
JWT_SECRET=supersecretkey
PORT=5000
```

### 3. Run the server

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

The API will be available at `http://localhost:5000`.

Interactive docs (Swagger UI): `http://localhost:5000/docs`

---

## API Endpoints

### Auth
| Method | Path              | Auth | Description       |
|--------|-------------------|------|-------------------|
| POST   | /auth/login       | —    | Login             |
| POST   | /auth/register    | —    | Register new user |

### Tables
| Method | Path                  | Auth  | Description              |
|--------|-----------------------|-------|--------------------------|
| GET    | /tables               | —     | All tables               |
| GET    | /tables/restaurants   | —     | All restaurants          |
| GET    | /tables/available     | —     | Available tables (query) |

**Query params for `/tables/available`:** `date`, `start_time`, `end_time`, `party_size`, `restaurant_id` (optional)

### User
| Method | Path                       | Auth  | Description            |
|--------|----------------------------|-------|------------------------|
| GET    | /user/bookings             | User  | My reservations        |
| POST   | /user/reservation          | User  | Create reservation     |
| PUT    | /user/reservation/{id}     | User  | Update reservation     |
| DELETE | /user/reservation/{id}     | User  | Cancel reservation     |

### Admin
| Method | Path                  | Auth  | Description          |
|--------|-----------------------|-------|----------------------|
| GET    | /admin/users          | Admin | All users            |
| DELETE | /admin/users/{id}     | Admin | Delete user          |
| GET    | /admin/reservations   | Admin | All reservations     |

---

## Frontend

The original HTML/JS frontend is **unchanged** — it still works with this Python backend since all API routes, request/response shapes, and JWT behaviour are identical.

Just make sure `frontend/assets/js/config.js` points to the correct backend URL.

---

## Default Credentials

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@gmail.com   | admin123  |
| User  | user@gmail.com    | user123   |
