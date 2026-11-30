# celery -A utils.celery.celery_app worker --loglevel=info

from celery import Celery

celery_app = Celery(
    "worker",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1",
    include=["utils.send_mail"],
)

