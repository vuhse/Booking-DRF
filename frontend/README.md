# Booking UI

React frontend for the Booking-DRF API. Built with Vite, React 18, React Router and plain CSS.

## Backend plan

| Capability | Endpoint | Notes |
|---|---|---|
| Register | `POST /api/auth/register/` | first_name, last_name, email, password; tokens nested under `tokens` |
| Login | `POST /api/auth/login/` | email/password; returns access and refresh |
| Refresh | `POST /api/token/refresh/` | SimpleJWT standard route is not mounted in `server/urls.py`; refresh flow is prepared but requires backend route |
| Logout | `POST /api/auth/logout/` | authenticated, sends refresh |
| Browse/detail/create/edit resources | `/api/resources/`, `/api/resources/{id}/` | list paginated; resource type is an integer ID. No type-list endpoint and no configured search fields. Ordering is globally configured. |
| List/create bookings | `/api/bookings/` | paginated; user/status read-only |
| Cancel booking | `POST /api/bookings/{id}/cancel/` | available to booking owner (or staff) |

Pages: Login, Register, Resources, Resource detail and booking, My bookings, Resource create/edit, Not found. The API doesn't expose resource types, so the resource form accepts the existing type ID. Search UI passes `search` as requested; backend currently has no SearchFilter fields on ResourceViewSet, so matching depends on future backend configuration. Booking status tabs filter the current paginated result locally because the API does not implement status filtering.

## Run alongside the backend

1. Start Django on `http://127.0.0.1:8000`.
2. In `frontend/`, run `npm install`, then `npm run dev`.
3. Use `npm run build` and `npm run lint` for production checks.

Set `VITE_API_URL` in `.env` to `/api` for the Vite proxy. The proxy forwards `/api` to Django. `.env.example` documents the default.

## Structure

- `src/api`: shared fetch wrapper, refresh handling and endpoint functions
- `src/context`: auth, theme and toast state
- `src/components`: reusable controls, navigation and feedback
- `src/pages`: route screens
- `src/styles`: design tokens and global styles
- `src/strings.js`: Russian interface copy

Dates are entered in the user's local timezone by `datetime-local`, converted to ISO 8601 with the browser's timezone offset, and formatted in the user's locale. The backend stores aware datetimes in UTC.

## Implementation note

The backend's `settings.py` does not mount SimpleJWT's token refresh view. Automatic refresh targets the conventional `/api/token/refresh/`; add that route to the backend for refresh to work. The frontend handles expiry by clearing the session and returning to sign in if refresh is unavailable.


