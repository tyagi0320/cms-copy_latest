import uuid
from sqlalchemy.orm import Session
from app.models.notification import Notification

class NotificationRepository:
    @staticmethod
    def create_notification(
        db: Session,
        user_id: uuid.UUID,
        sender_id: uuid.UUID | None,
        ntype: str,
        title: str,
        message: str,
        reference_id: uuid.UUID | None
    ) -> Notification:
        """Inserts a new notification record into the database."""
        db_notification = Notification(
            user_id=user_id,
            sender_id=sender_id,
            type=ntype,
            title=title,
            message=message,
            reference_id=reference_id
        )
        db.add(db_notification)
        db.commit()
        db.refresh(db_notification)
        return db_notification

    @staticmethod
    def get_user_notifications(
        db: Session, 
        user_id: uuid.UUID, 
        limit: int = 20, 
        page: int = 1
    ) -> list[Notification]:
        """Fetches a paginated list of notifications for a specific user, newest first."""
        skip = (page - 1) * limit
        return db.query(Notification)\
            .filter(Notification.user_id == user_id)\
            .order_by(Notification.created_at.desc())\
            .offset(skip)\
            .limit(limit)\
            .all()
