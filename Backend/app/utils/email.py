import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from jinja2 import Environment, FileSystemLoader
from app.core.config import settings
from pathlib import Path

# Robust pathing: find the 'templates' folder relative to this file's location
BASE_DIR = Path(__file__).resolve().parent.parent
TEMPLATES_DIR = BASE_DIR / "templates"

def _send_core_email(to_email: str, subject: str, context: dict):
    """
    Renders the unified email.html template and sends the email via SMTP.
    """
    try:
        # 1. Setup Jinja2 Environment
        if not TEMPLATES_DIR.exists():
            print(f"CRITICAL: Template directory not found at {TEMPLATES_DIR}")
            return

        env = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))
        template = env.get_template("email.html")
        html_content = template.render(**context)

        # 2. Construct the Email Message
        msg = MIMEMultipart("alternative")
        msg["From"] = settings.EMAIL_ADDRESS
        msg["To"] = to_email
        msg["Subject"] = subject

        msg.attach(MIMEText(html_content, "html"))

        # 3. Connect to Server and Send
        with smtplib.SMTP(settings.SMTP_SERVER, settings.SMTP_PORT) as server:
            server.starttls()  # Secure the connection
            server.login(
                settings.EMAIL_ADDRESS,
                settings.EMAIL_PASSWORD
            )
            server.send_message(msg)
            print(f"SUCCESS: Email sent to {to_email}")

    except Exception as e:
        print(f"ERROR: Failed to send email to {to_email}. Reason: {str(e)}")


def send_otp_email(to_email: str, subject: str, context: dict):
    """Handles initial user registration verification emails."""
    _send_core_email(to_email, subject, context)


def send_resendotp_email(to_email: str, subject: str, context: dict):
    """Handles manually re-requested registration code emails."""
    _send_core_email(to_email, subject, context)


def send_resetpassotp_email(to_email: str, subject: str, context: dict):
    """Handles account password reset recovery token emails."""
    _send_core_email(to_email, subject, context)


def send_suspension_email(to_email: str, subject: str, context: dict):
    """Handles administrative user ban and restriction notification emails."""
    _send_core_email(to_email, subject, context)
