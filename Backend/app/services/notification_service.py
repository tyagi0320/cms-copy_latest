import uuid
from sqlalchemy.orm import Session
from app.repository.notification_repo import NotificationRepository
from app.utils.websocket_manager import notification_manager

async def create_and_send_notification(
    db: Session, 
    user_id: str, 
    sender_id: str | None, 
    ntype: str, 
    title: str, 
    message: str, 
    reference_id: str | None = None
):
    """Parses inputs, saves notification to PostgreSQL, and pushes via WebSockets."""
    # 1. Convert incoming string identifiers to UUID objects safely
    parsed_user_id = uuid.UUID(user_id) if isinstance(user_id, str) else user_id
    parsed_sender_id = uuid.UUID(sender_id) if isinstance(sender_id, str) and sender_id else sender_id
    parsed_reference_id = uuid.UUID(reference_id) if isinstance(reference_id, str) and reference_id else reference_id

    # 2. Save via the Repository Layer
    db_notification = NotificationRepository.create_notification(
        db=db,
        user_id=parsed_user_id,
        sender_id=parsed_sender_id,
        ntype=ntype,
        title=title,
        message=message,
        reference_id=parsed_reference_id
    )

    # 3. Build standardized real-time payload structure
    payload = {
        "id": str(db_notification.id),
        "type": db_notification.type,
        "title": db_notification.title,
        "message": db_notification.message,
        "reference_id": str(db_notification.reference_id) if db_notification.reference_id else None,
        "created_at": db_notification.created_at.isoformat(),
        "is_read": db_notification.is_read
    }

    # 4. Push message to active connections
    await notification_manager.send_personal_notification(str(user_id), payload)
    
    return db_notification
