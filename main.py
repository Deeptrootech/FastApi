from fastapi import FastAPI
from routes import auth, projects, issue, comments
from routes.frontend import register_frontend

app = FastAPI(title="Issue Tracker")

API_PREFIX = "/api/v1"

app.include_router(auth.router, prefix=API_PREFIX, tags=["auth"])
app.include_router(projects.router, prefix=API_PREFIX, tags=["projects"])
app.include_router(issue.router, prefix=API_PREFIX, tags=["issues"])
app.include_router(comments.router, prefix=API_PREFIX, tags=["comments"])

register_frontend(app)
