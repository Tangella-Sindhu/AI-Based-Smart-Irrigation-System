from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.models import Notification, FCMToken
from app.auth import get_current_user


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


# ============================================================
# GET UNREAD NOTIFICATIONS
# ============================================================

@router.get("/")
def get_notifications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = current_user["user_id"]

    notifications = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    return [
        {
            "notification_id": notification.notification_id,
            "field_id": notification.field_id,
            "message": notification.message,
            "is_read": notification.is_read,
            "created_at": notification.created_at,
        }
        for notification in notifications
    ]


# ============================================================
# MARK NOTIFICATION AS READ
# ============================================================

@router.post("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = current_user["user_id"]

    notification = (
        db.query(Notification)
        .filter(
            Notification.notification_id == notification_id,
            Notification.user_id == user_id
        )
        .first()
    )

    if not notification:
        return {
            "message": "Notification not found"
        }

    notification.is_read = True

    db.commit()

    return {
        "message": "Notification marked as read",
        "notification_id": notification.notification_id
    }


# ============================================================
# REGISTER FCM TOKEN
# ============================================================

class FCMTokenRequest(BaseModel):
    token: str


@router.post("/token")
def register_fcm_token(
    data: FCMTokenRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = current_user["user_id"]

    existing_token = (
        db.query(FCMToken)
        .filter(FCMToken.token == data.token)
        .first()
    )

    if existing_token:
        existing_token.user_id = user_id
    else:
        db.add(
            FCMToken(
                user_id=user_id,
                token=data.token
            )
        )

    db.commit()

    return {
        "message": "FCM token registered successfully"
    }