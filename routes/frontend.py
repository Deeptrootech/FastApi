"""Serve only known React page paths; missing APIs and assets remain 404s."""
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

DIST = Path(__file__).resolve().parents[1] / "frontend" / "dist"


def register_frontend(app: FastAPI):
    if not DIST.is_dir():
        return  # Vite serves the frontend during development.
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/", include_in_schema=False)
    @app.get("/login", include_in_schema=False)
    @app.get("/register", include_in_schema=False)
    @app.get("/projects", include_in_schema=False)
    @app.get("/issues", include_in_schema=False)
    @app.get("/account", include_in_schema=False)
    @app.get("/projects/{project_id:int}", include_in_schema=False)
    @app.get("/issues/{issue_id:int}", include_in_schema=False)
    def frontend_page():
        return FileResponse(DIST / "index.html", headers={"Cache-Control": "no-cache"})
