# Booking DRF

**A Django REST Framework API and React frontend for booking resources.**

[Русская версия](README-RU.md)

Booking DRF provides JWT authentication, a resource catalogue, and booking management. This repository contains the Django REST Framework API and a React application in frontend/.

## Features

- Register, sign in, refresh, and sign out with JWT tokens.
- Browse active resources, create resources, and manage bookings.
- Regular users see their own bookings; staff users can see all bookings.
- Reject overlapping pending or confirmed bookings for the same resource.
- Paginated lists, request throttling, and an OpenAPI schema.
- Responsive React screens for the resource catalogue, resource details, authentication, bookings, and resource forms, with persistent light/dark themes.
- Keyboard-friendly navigation and dialogs, inline form validation, and retryable loading/error states.

## Stack

- Python 3.12+, Django 6.1, Django REST Framework 3.18
- PostgreSQL and Simple JWT
- React 18, Vite, React Router, and plain CSS

## Run locally on Windows

### Backend

Install PostgreSQL and create a database and user. Then install the Python dependencies and prepare the root .env file:

    py -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Copy-Item .env.example .env

Set the database connection and a secret key in .env:

    SECRET_KEY=replace-with-a-long-random-secret
    DB_NAME=booking_db
    DB_USER=booking_user
    DB_PASSWORD=your-database-password
    DB_HOST=127.0.0.1
    DB_PORT=5432

Apply migrations and run Django:

    python manage.py migrate
    python manage.py runserver 127.0.0.1:8000

The API is served at http://127.0.0.1:8000/.

### Initial data

Create an administrator:

    python manage.py createsuperuser

Sign in at http://127.0.0.1:8000/admin/ and add one or more Resource types. Resource types are managed in Django Admin because no resource-type API endpoint exists. The database starts without resources; add resources before booking is available in the catalogue.

### Frontend

Install Node.js LTS with npm. In a second terminal:

    cd frontend
    npm install
    npm run dev

Open the Vite URL shown in the terminal (usually http://localhost:5173/). Vite proxies /api requests to Django at http://127.0.0.1:8000, so local development needs no CORS setup.

The catalogue search can be focused with Ctrl+K (or Command+K on macOS). Search results depend on search fields being configured by the API; booking status filters apply to the currently loaded page.

Frontend checks:

    npm run lint
    npm run build

The frontend defaults VITE_API_URL to /api; see frontend/.env.example. In production, serve the frontend on the same origin as Django or configure the web server to proxy /api to Django.

## Run the full stack with Docker Compose

Install Docker Desktop and create the root .env file as described above. Set SECRET_KEY, DB_NAME, DB_USER, and DB_PASSWORD. Compose starts PostgreSQL, applies Django migrations, then starts the API and React/Vite frontend:

    docker compose up --build

Open the frontend at http://localhost:5173/. The API is available at http://localhost:8000/. Create an administrator in a second terminal:

    docker compose exec backend python manage.py createsuperuser

Then sign in to Django Admin at http://localhost:8000/admin/ and add resource types. PostgreSQL data is kept in the postgres_data volume. Both app containers use development servers; use production servers and settings for deployment.

### Run only the Django container

The root Dockerfile can also run Django against a PostgreSQL server managed outside Compose. Create the root .env file and set DB_HOST to the database hostname. For PostgreSQL running directly on the Windows host, use host.docker.internal.

Build the backend image, apply migrations, and start the API:

    docker build -t booking-drf .
    docker run --rm --env-file .env booking-drf python manage.py migrate
    docker run --rm --env-file .env -p 8000:8000 booking-drf

This starts only the Django API. Start the frontend separately using the npm instructions above. The container runs Django's development server; use a production WSGI server and production settings for deployment.

## API documentation

| Documentation | URL |
|---|---|
| Swagger UI | http://127.0.0.1:8000/api/docs/ |
| OpenAPI schema | http://127.0.0.1:8000/api/schema/ |

## API endpoints

All paths are relative to http://127.0.0.1:8000. Lists use page-number pagination with 20 results per page and return count, next, previous, and results.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register/ | Public | Create an account with first_name, last_name, email, password; tokens are nested under tokens. |
| POST | /api/auth/login/ | Public | Accept email and password; return access and refresh. |
| POST | /api/token/refresh/ | Public | Accept refresh; return a new access token and a rotated refresh token. |
| POST | /api/auth/logout/ | Authenticated | Accept refresh and blacklist it. |

Use Authorization: Bearer <access-token> for authenticated requests. Access tokens expire after 15 minutes; refresh tokens after 7 days. Refresh rotation and blacklisting after rotation are enabled.

### Resources

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/resources/ | Public | List active resources. |
| POST | /api/resources/ | Authenticated | Create a resource; the current user is assigned as owner. |
| GET | /api/resources/{id}/ | Public | Retrieve an active resource. |
| PUT, PATCH | /api/resources/{id}/ | Owner | Update a resource. |
| DELETE | /api/resources/{id}/ | Owner | Delete a resource. |

Resource fields include type (integer ResourceType ID), name, description, capacity, price_per_slot, attributes, open_time, close_time, slot_minutes, min_slots, max_slots, and is_active. owner and created_at are read-only. Manage types in Django Admin.

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/bookings/ | Authenticated | List the current user's bookings; staff can see all. |
| POST | /api/bookings/ | Authenticated | Create a booking. |
| GET | /api/bookings/{id}/ | Owner or staff | Retrieve a booking. |
| PATCH | /api/bookings/{id}/ | Owner or staff | Partially update a booking. |
| POST | /api/bookings/{id}/cancel/ | Owner or staff | Cancel a booking. |

Create a booking with resource, start, end, and optional comment. The API assigns user and the initial pending status. It rejects an end time not after the start, an inactive resource, or an overlap with a pending or confirmed booking for that resource. user and status are read-only. Cancelled and completed bookings cannot be cancelled again.

## Limitations

- There is no API endpoint for resource types; manage them in Django Admin.
- Resource search fields are not configured. The API has no booking status filter; frontend status tabs filter only the current page.
- Resource hours, slot limits, capacity, and price are stored but not fully enforced by booking validation; total_price is not calculated from them.
- Settings are for development. Configure DEBUG, ALLOWED_HOSTS, and secret management before deployment.
- accounts/tests.py and bookings/tests.py contain no behavior tests yet.

## Checks

    python manage.py check
    python manage.py test

## Project layout

    Booking-DRF/
    ├── accounts/       Authentication views and URLs
    ├── bookings/       Resource and booking models, API, permissions, and admin
    ├── server/         Django settings and root URLs
    ├── frontend/       React/Vite application
    ├── manage.py
    ├── requirements.txt
    ├── .env.example
    ├── README.md
    └── README-RU.md
