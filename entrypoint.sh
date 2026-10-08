#!/bin/sh
set -e

# Worker containers supply their own command.
if [ "$#" -gt 0 ]; then
    exec "$@"
fi

echo "Running Alembic migrations..."
alembic upgrade head

echo "Starting FastAPI..."
exec uvicorn main:app --host 0.0.0.0 --port 8000
