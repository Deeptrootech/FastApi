# Issue Tracker

A full-stack issue-tracking application built with FastAPI, PostgreSQL, SQLAlchemy, Alembic, BackgroundTasks, React, and Vite. Users can register and sign in, create projects, manage project members, create and update issues, and add comments.

## Technology stack

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL
- **Authentication:** JWT
- **Migrations:** Alembic
- **Frontend:** React, TypeScript, Vite
- **Deployment:** Docker Compose

## Prerequisites

Install the following tools before starting:

- Docker and Docker Compose
- Git
- Node.js and npm (only needed for frontend development with Vite)
- Python 3.11+ and `uv` (only needed when running the backend outside Docker)

## Quick start with Docker

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd appfastapi
   ```

2. Review `.env` and set your own values. At minimum, configure `DATABASE_URL` for the Compose database:

   ```env
   DATABASE_URL=postgresql://postgres:postgres@database:5432/issue_tracking_db
   ```

   Keep email credentials private and do not commit real secrets to source control.

3. Build and start the application and PostgreSQL:

   ```bash
   docker compose up --build
   ```

   The container automatically runs `alembic upgrade head` before starting Uvicorn.

4. Open the application:

   - Web application: <http://localhost:8000>
   - Swagger API documentation: <http://localhost:8000/docs>
   - ReDoc: <http://localhost:8000/redoc>

To stop the services, press `Ctrl+C`. To stop them in the background:

```bash
docker compose down
```

PostgreSQL data is stored in the Docker volume `postgres_data`. Remove the volume only when you intentionally want to delete the database:

```bash
docker compose down -v
```

## Local development

### Backend

From the repository root, create and activate a virtual environment, then install dependencies:

```bash
uv venv --python 3.11 .venv
source .venv/bin/activate
uv pip install -r requirements.txt
```

Start PostgreSQL with Docker. The Compose database is available only inside the Compose network, so for a backend running on the host use a local PostgreSQL instance or publish the database port and update `DATABASE_URL` accordingly.

For a host PostgreSQL instance, an example connection string is:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/issue_tracking_db
```

Run migrations and start FastAPI:

```bash
alembic upgrade head
uvicorn main:app --reload
```

The backend runs at <http://localhost:8000>.

### Frontend with Vite

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` requests to the FastAPI server. For a production frontend build:

```bash
npm run build
```

The Docker image performs this frontend build automatically and FastAPI serves the generated application on port 8000.

## API overview

All API endpoints use the `/api/v1` prefix. The complete, interactive reference is available at `/docs` after the server starts.

| Feature | Method | Endpoint |
| --- | --- | --- |
| Register | `POST` | `/api/v1/auth/register` |
| Login | `POST` | `/api/v1/auth/login` |
| Current user | `GET` | `/api/v1/auth/me` |
| List projects | `GET` | `/api/v1/projects` |
| Create project | `POST` | `/api/v1/projects` |
| Get project | `GET` | `/api/v1/projects/{project_id}` |
| List project members | `GET` | `/api/v1/projects/{project_id}/members` |
| Add project member | `POST` | `/api/v1/projects/{project_id}/add-member` |
| List issues | `GET` | `/api/v1/issues` |
| Get issue | `GET` | `/api/v1/issues/{issue_id}` |
| Create issue | `POST` | `/api/v1/projects/{project_id}/issues/` |
| Change issue status | `PATCH` | `/api/v1/issues/{issue_id}/status` |
| Delete issue | `DELETE` | `/api/v1/issues/{issue_id}` |
| List comments | `GET` | `/api/v1/issues/{issue_id}/comments` |
| Add comment | `POST` | `/api/v1/issues/{issue_id}/comments` |

## Example API flow

1. Register a user with `POST /api/v1/auth/register`:

   ```json
   {
     "name": "Demo User",
     "email": "demo@example.com",
     "password": "change-this-password"
   }
   ```

2. Log in with `POST /api/v1/auth/login` and use the returned JWT as a Bearer token for protected endpoints.

3. Create a project with `POST /api/v1/projects`:

   ```json
   {
     "name": "Website Redesign",
     "description": "Track work for the new website"
   }
   ```

4. Create an issue with `POST /api/v1/projects/{project_id}/issues/`:

   ```json
   {
     "title": "Fix login validation",
     "description": "Show a useful message for invalid credentials",
     "priority": "MEDIUM",
     "status": "OPEN",
     "assigned_to": 1
   }
   ```

Use Swagger at <http://localhost:8000/docs> to authenticate and try the endpoints interactively.

## Database migrations

Create a new migration after model changes:

```bash
alembic revision --autogenerate -m "describe the change"
alembic upgrade head
```

Check the current migration revision:

```bash
alembic current
```

## Tests

Run the test suite from the repository root:

```bash
pytest
```

## Project structure

```text
appfastapi/
├── main.py              # FastAPI application and router registration
├── routes/              # Authentication, project, issue, and comment endpoints
├── models/              # SQLAlchemy models
├── schema/              # Pydantic request and response schemas
├── database/            # Database configuration and session handling
├── alembic/             # Database migrations
├── frontend/            # React/Vite client
├── tests/               # Automated tests
├── Dockerfile
└── docker-compose.yaml
```

## Troubleshooting

- If the application container has stale code, rebuild it with `docker compose up -d --build app`.
- If the frontend shows API 404 errors, confirm that the backend is running on port 8000 and that requests include the `/api/v1` prefix.
- If the database connection fails during local development, check that `DATABASE_URL` uses a host-reachable PostgreSQL hostname and port. The hostname `database` works inside Docker Compose, not from the host machine.
- If migrations fail, inspect the database connection in `.env`, then run `alembic upgrade head` again after PostgreSQL is ready.
