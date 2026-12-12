# TaskMate

TaskMate is a task-management app with a Next.js frontend and a Laravel API.
Users can create an account, manage personal tasks, and ask Gemini to suggest
tasks for a goal. AI-generated suggestions are editable and are only saved
after the user explicitly adds them.

## Features

- Secure sign-in using an HttpOnly cookie and a same-origin API proxy.
- Authenticated, per-user task lists with priority and optional due dates.
- Gemini AI task planning with editable suggestions.
- PostgreSQL-backed Render Blueprint deployment.

## Requirements

- PHP 8.3+ and Composer.
- Node.js and npm.
- PostgreSQL for a production deployment.
- A Google Gemini API key to use AI planning.

## Run locally

1. In `backend`, install dependencies and prepare Laravel:

   ```powershell
   composer install
   Copy-Item .env.example .env
   php artisan key:generate
   php artisan migrate
   php artisan serve
   ```

2. Set `GEMINI_API_KEY` in `backend/.env` to your own key. Never commit it.
   The default model is `gemini-3.6-flash`; override it with `GEMINI_MODEL` if
   needed.

3. In `frontend`, install dependencies and start Next.js:

   ```powershell
   npm ci
   npm run dev
   ```

The frontend proxy targets `http://127.0.0.1:8000` during development. For a
different API host, set `API_URL` in the frontend runtime environment.

## Deploy with Render Blueprint

Create a Blueprint from the repository root using `render.yaml`. Configure:

- Backend `APP_URL`: the public HTTPS URL of the Laravel service.
- Backend `CORS_ALLOWED_ORIGINS`: the public HTTPS URL of the frontend.
- Backend `GEMINI_API_KEY`: a secret Gemini API key, entered in Render only.
- Frontend `API_URL`: the backend URL reachable by the frontend service.

Render generates `APP_KEY` and provisions the PostgreSQL connection. Keep
`APP_DEBUG=false` in production and do not add provider keys to frontend
`NEXT_PUBLIC_*` variables.

## AI planner privacy and behavior

When a user asks for a plan, their goal and optional target date are sent from
the Laravel backend to Google Gemini. The Gemini key is never sent to the
browser. Suggestions are validated, limited to eight, editable in the UI, and
not persisted until the user adds them.

## Validation

Run backend tests from `backend`:

```powershell
php artisan test
```

Run frontend checks from `frontend`:

```powershell
npm run lint
npm run build
```
