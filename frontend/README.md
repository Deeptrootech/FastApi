# Issue Tracker frontend

The React application calls FastAPI through the `/api/v1` prefix.

## How the files connect

- `src/App.tsx`: the forms and dashboard you see in the browser.
- `src/api.ts`: sends form data to FastAPI using `fetch`.
- `vite.config.ts`: forwards `/api` requests to port 8000 during development.
- `../main.py`: registers API routes under `/api/v1` and serves the built frontend.

For example, clicking Login sends `POST /api/v1/auth/login`. Vite forwards that
same path to FastAPI; it does not remove `/api/v1`.

## Development

Start the backend from the repository root:

```bash
docker compose up --build app database
```

Then, in this `frontend` directory, run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Vite forwards `/api` requests to FastAPI.

## Production build

```bash
npm run build
```

Restart FastAPI and open `http://localhost:8000`. FastAPI serves the generated
`dist` directory directly. `docker compose up --build` performs this build
automatically, so a manual production build is optional.

## Login or registration returns Not Found

Open `http://localhost:8000/docs`. Login should be `/api/v1/auth/login`.
If it shows `/auth/login`, Docker is running an older copy of the backend.
From the repository root, rebuild only the app:

```bash
docker compose up -d --build --no-deps app
```

A container restart alone does not copy changed source files into the image.
Restart `npm run dev` after editing Vite configuration. During development use
port 5173; after building React, port 8000 serves both the frontend and API.

## Docker page routes return 404 or local Uvicorn has a database error

Compose starts Uvicorn automatically through `entrypoint.sh`. Open
`http://localhost:8000/login`; you do not need a second Uvicorn process.
If `/` works but `/login` or `/projects` returns 404, rebuild the app using the
command above. The current `routes/frontend.py` serves React's `index.html`
for those page URLs, including browser refreshes.

The default database hostname, `database`, is a Compose service name that works
inside the Docker network. PostgreSQL is not published to a host port in this
Compose configuration, so a Uvicorn process running directly on your computer
cannot use that connection. Use the Compose backend on port 8000. For frontend
live updates, run `npm run dev` and open port 5173; its API proxy uses that backend.

## React structure and UI conventions

- `App.tsx` owns route definitions and loads page modules on demand with
  React `lazy` and `Suspense`: https://react.dev/reference/react/lazy.
- `components/Layout.tsx` owns the responsive workspace shell. Page components
  render inside its router outlet.
- `components/AuthLayout.tsx`, `Dialog.tsx`, `Icon.tsx`, and `Feedback.tsx`
  provide shared presentation. The native dialog provides focus containment
  and Escape handling; forms keep labels and native validation.
- `api/` owns typed HTTP calls; `auth/AuthContext.tsx` owns the current session.
  Component state owns transient UI such as dialogs and pending submissions.
- `hooks/useLoad.ts` ignores results from outdated requests. Issue filters and
  pagination live in URL search parameters for refresh and Back navigation.
- `styles.css` defines shared colors, spacing, component styles, responsive
  layouts, keyboard focus indicators, and reduced-motion support.

`routes/frontend.py` only serves the built app for supported page URLs. React
Router controls navigation and React renders the screens. During development,
Vite serves React and proxies API requests to FastAPI.
