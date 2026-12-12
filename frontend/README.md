# TaskMate

TaskMate uses a Next.js frontend and a Laravel API. Browser requests go through
the frontend's same-origin `/api` route handler. The handler keeps the
Sanctum token in an HttpOnly cookie and forwards authenticated requests to
Laravel; do not expose the backend token to browser JavaScript.

## Local development

Start the Laravel API from `backend`:

```bash
composer install
php artisan key:generate
php artisan migrate
php artisan serve
```

In another terminal, start the frontend from `frontend`:

```bash
npm ci
npm run dev
```

The local frontend API proxy uses `http://127.0.0.1:8000` by default. To use
another backend address, set `API_URL` in the frontend runtime environment.

## Deploy with Render

Create a Blueprint using the repository's root `render.yaml`. Set the
`sync: false` values to the actual service URLs:

- Backend `APP_URL`: the public HTTPS URL of `taskmate-api`.
- Backend `CORS_ALLOWED_ORIGINS`: the public HTTPS URL of `taskmate-web`.
- Frontend `API_URL`: the backend URL reachable by the frontend service.

Render generates `APP_KEY` and supplies the Postgres connection string. Keep
`APP_DEBUG` disabled and use HTTPS for public traffic. The frontend's `API_URL`
is server-side only; do not rename it to `NEXT_PUBLIC_API_URL`.

Before using this with real users, configure email verification and password
recovery, establish database backups/retention, and add production monitoring.
Those operational features are not included yet.

The task ownership migration leaves any pre-existing tasks unassigned rather
than exposing shared tasks to every account. If the deployed database already
contains tasks, back it up and assign those records to the appropriate users
before deploying this change.
