import os
import firebase_admin
from firebase_admin import credentials, messaging

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LOCAL_SERVICE_ACCOUNT = os.path.join(
    BASE_DIR,
    "ai-irrigation-system-32b47-firebase-adminsdk-fbsvc-a62717d087.json"
)

SERVICE_ACCOUNT_FILE = os.getenv(
    "FIREBASE_SERVICE_ACCOUNT_PATH",
    LOCAL_SERVICE_ACCOUNT
)

if not firebase_admin._apps:
    cred = credentials.Certificate(SERVICE_ACCOUNT_FILE)
    firebase_admin.initialize_app(cred)


def send_push_notification(token: str, title: str, body: str):
    message = messaging.Message(
        notification=messaging.Notification(
            title=title,
            body=body,
        ),
        token=token,
    )

    return messaging.send(message)