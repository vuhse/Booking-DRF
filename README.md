<div align="center">

# Booking DRF

**A REST API foundation for booking resources and services.**

[Русская версия](README-RU.md)

</div>

---

Booking DRF is a Django REST Framework backend for managing bookable resources and reservations. The project currently includes JWT authentication, resource and booking endpoints, ownership-based permissions, and a basic check for overlapping reservations.

> **Project status:** early development. Some booking rules and supporting endpoints are not implemented yet. See [Current scope and limitations](#current-scope-and-limitations).

## Features

- Register and sign in with email and password
- JWT access and refresh tokens
- Create and manage resources
- Create and update bookings; cancel a booking through a dedicated action
- Keep regular users' bookings private; staff users can view all bookings
- Reject reservations that overlap an active booking for the same resource
- Browse the API through interactive Swagger UI and an OpenAPI schema
- Paginated API list responses and request throttling

## Tech stack

| Component | Technology |
|---|---|
| Backend | Django 6.1 |
| API | Django REST Framework 3.18 |
| Authentication | Simple JWT 5.5 |
| Database | PostgreSQL |

## Getting started

### Requirements

- Python 3.12 or newer
- Git

### Install

```powershell
git clone https://github.com/vuhse/Booking-DRF.git
cd Booking-DRF

py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Configure environment variables

Create a `.env` file in the project root:

```powershell
Copy-Item .env.example .env
```

Set the values in `.env` for your local setup:

```dotenv
SECRET_KEY=replace-with-a-unique-secret-key
DB_NAME=booking_db
DB_USER=booking_user
DB_PASSWORD=your-database-password
DB_HOST=localhost
DB_PORT=5432
```

Create the PostgreSQL database and user first, then set their credentials above. The application reads these values at startup.

### Create database tables and run the server

The `bookings` app does not currently include committed model migrations. Generate its initial migration before applying database migrations:

```powershell
python manage.py makemigrations bookings
python manage.py migrate
python manage.py runserver
```

The API server runs at `http://127.0.0.1:8000/`. Create an administrator account with `python manage.py createsuperuser` if needed.

## API documentation

The API schema is generated with `drf-spectacular` and is available at:

| Format | URL |
|---|---|
| Swagger UI | `http://127.0.0.1:8000/api/docs/` |
| OpenAPI schema | `http://127.0.0.1:8000/api/schema/` |

Start the development server and open the Swagger UI URL to explore and try the available endpoints.

## API

All endpoints are served from the local base URL `http://127.0.0.1:8000`.

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Public | Create an account |
| `POST` | `/api/auth/login/` | Public | Obtain access and refresh tokens |
| `POST` | `/api/auth/logout/` | Authenticated | Blacklist a refresh token |

Register with:

```json
{
  "first_name": "Alex",
  "last_name": "Taylor",
  "email": "alex@example.com",
  "password": "your-password"
}
```

Login accepts `email` and `password`. Registration returns tokens inside a `tokens` object; login returns the token pair directly. Send the access token on authenticated requests:

```http
Authorization: Bearer <access-token>
```

Logout expects the refresh token in the request body:

```json
{
  "refresh": "<refresh-token>"
}
```

The configured token lifetimes are 15 minutes for access tokens and 7 days for refresh tokens. Refresh-token rotation and blacklisting after rotation are enabled, but a refresh endpoint is not currently connected in the project URL configuration.

### Resources

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/resources/` | Public | List active resources |
| `POST` | `/api/resources/` | Authenticated | Create a resource |
| `GET` | `/api/resources/{id}/` | Public | Retrieve an active resource |
| `PUT`, `PATCH` | `/api/resources/{id}/` | Owner of an active resource | Update a resource |
| `DELETE` | `/api/resources/{id}/` | Owner of an active resource | Delete a resource |

The resource model includes its type, name, description, capacity, price per slot, attributes, operating hours, slot length, slot limits, and active state. The API sets the owner to the authenticated user when creating a resource.

### Bookings

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/bookings/` | Authenticated | List the current user's bookings; staff can see all |
| `POST` | `/api/bookings/` | Authenticated | Create a booking |
| `GET` | `/api/bookings/{id}/` | Booking owner or staff | Retrieve a booking |
| `PATCH` | `/api/bookings/{id}/` | Booking owner or staff | Partially update a booking |
| `POST` | `/api/bookings/{id}/cancel/` | Booking owner or staff | Cancel a booking |

Bookings default to the `pending` status. The API rejects an end time that is not after the start time, an inactive resource, or a time range that overlaps another `pending` or `confirmed` booking for the same resource. Users cannot set the booking owner or status through the regular serializer.

## Current scope and limitations

- There is no API endpoint for creating or managing resource types. A `ResourceType` must exist before a resource can be created. For development, create one in the Django shell:

  ```powershell
  python manage.py shell
  ```

  ```python
  from bookings.models import ResourceType
  ResourceType.objects.get_or_create(name="Room", slug="room")
  ```

- Operating hours, slot length and slot limits are stored on resources, but are not yet enforced when validating a booking.
- Capacity and price are not used to calculate or validate a booking total; `total_price` currently defaults to zero.
- Refresh-token rotation is configured, but no refresh URL is currently exposed.
- The repository's app test modules are placeholders; automated behavior tests have not been implemented yet.
- The project settings are for development. Before deployment, configure production-safe `DEBUG`, `ALLOWED_HOSTS`, and secret management.

## Development checks

```powershell
python manage.py check
python manage.py test
```

## Project layout

```text
Booking-DRF/
├── accounts/       Registration and JWT login/logout
├── bookings/       Resource and booking models, API, and permissions
├── server/         Django project settings and root URLs
├── manage.py
├── requirements.txt
├── .env.example
├── README.md       English documentation
└── README-RU.md    Russian documentation
```
