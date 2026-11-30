import asyncio
from email.message import EmailMessage
from aiosmtplib import send
from logger import logger

from utils.celery import celery_app


# Background task to send the email
@celery_app.task
def send_register_success_email(to_email: str, username: str):
    """Function to send a login success email."""
    message = EmailMessage()
    message["From"] = "deep.pathak@trootech.com"  # Replace with your email
    message["To"] = to_email
    message["Subject"] = "SignUp Successful"
    message.set_content(
        f"Hello {username},\n\nYou have successfully Registered your account.\n\nThank you!"
    )

    try:
        asyncio.run(send(
            message,
            hostname="smtp.gmail.com",  # e.g., smtp.gmail.com
            port=465,
            username="deep.pathak@trootech.com",
            password="lhhe svyl cqhg pzbb",
            use_tls=True,
        ))
    except Exception as e:
        logger.error(f"Error Occured while connecting to SMTP : {e}")
