# Booking UI

React frontend for the Booking-DRF API. Built with Vite, React 18, React Router and plain CSS.

## Backend plan

| Capability | Endpoint | Notes |
|---|---|---|
| Register | `POST /api/auth/register/` | first_name, last_name, email, password; tokens nested under `tokens` |
| Login | `POST /api/auth/login/` | email/password; returns access and refresh |
| Refresh | `POST /api/token/refresh/` | SimpleJWT rotating refresh; returns a replacement refresh token |
| Logout | `POST /api/auth/logout/` | authenticated, sends refresh |
| Browse/detail/create/edit resources | `/api/resources/`, `/api/resources/{id}/` | list paginated; resource type is an integer ID. No type-list endpoint and no configured search fields. Ordering is globally configured. |
| List/create bookings | `/api/bookings/` | paginated; user/status read-only |
| Cancel booking | `POST /api/bookings/{id}/cancel/` | available to booking owner (or staff) |

Pages: Login, Register, Resources, Resource detail and booking, My bookings, Resource create/edit, Not found. The API doesn't expose resource types, so the resource form accepts the existing type ID. Search UI passes `search` as requested; backend currently has no SearchFilter fields on ResourceViewSet, so matching depends on future backend configuration. Booking status tabs filter the current paginated result locally because the API does not implement status filtering.

## Run the app

Requirements: Python dependencies installed from the repository's `requirements.txt`, Node.js LTS with npm, and the configured PostgreSQL database.

1. In a terminal at the repository root, run `venv\\Scripts\\python.exe manage.py runserver 127.0.0.1:8000`.
2. In another terminal, run `cd frontend`, `npm install`, then `npm run dev`.
3. Open the Vite URL printed in the second terminal (normally `http://localhost:5173`). The Vite `/api` proxy forwards calls to Django at `127.0.0.1:8000`.

The frontend defaults `VITE_API_URL` to `/api`; `frontend/.env.example` documents it. On a fresh database, create an admin user with `venv\\Scripts\\python.exe manage.py createsuperuser`, add resource types at `/admin/`, then resources can be created in the frontend. For a production deployment, serve the built frontend on the same origin as Django or configure the web server to proxy `/api` to Django.

## Structure

- `src/api`: shared fetch wrapper, refresh handling and endpoint functions
- `src/context`: auth, theme and toast state
- `src/components`: reusable controls, navigation and feedback
- `src/pages`: route screens
- `src/styles`: design tokens and global styles
- `src/strings.js`: Russian interface copy

Dates are entered in the user's local timezone by `datetime-local`, converted to ISO 8601, and formatted in the user's locale. Django stores aware datetimes in UTC.
