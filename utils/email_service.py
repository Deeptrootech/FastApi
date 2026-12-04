import os
import smtplib
from email.message import EmailMessage


class EmailService:
    def __init__(self):
        self.host = os.getenv("EMAIL_HOST", "smtp.gmail.com")
        self.port = int(os.getenv("EMAIL_PORT", "587"))
        self.username = os.environ["EMAIL_HOST_USER"]
        self.password = os.environ["EMAIL_HOST_PASSWORD"]

    def send_email(self, to: str, subject: str, body: str):
        message = EmailMessage()
        message["From"] = self.username
        message["To"] = to
        message["Subject"] = subject
        message.set_content(body)

        with smtplib.SMTP(self.host, self.port, timeout=30) as smtp:
            smtp.starttls()
            smtp.login(self.username, self.password)
            smtp.send_message(message)
