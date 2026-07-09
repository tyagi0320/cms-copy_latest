import uuid
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from sqlalchemy.orm import Session

from app.db.debs import get_db
from app.dependencies.auth import get_current_user
from app.repository.notification_repo import NotificationRepository
from app.utils.websocket_manager import notification_manager
from fastapi.security import HTTPBearer
from fastapi.security import HTTPAuthorizationCredentials

security = HTTPBearer()
router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: str,
):
    await notification_manager.connect(
        user_id,
        websocket,
    )

    try:
        while True:
            message = await websocket.receive_text()

            if message == "ping":
                await websocket.send_text("pong")

    except WebSocketDisconnect:
        notification_manager.disconnect(
            user_id,
            websocket,
        )

    except Exception:
        notification_manager.disconnect(
            user_id,
            websocket,
        )


@router.get("/", status_code=status.HTTP_200_OK)
def get_my_notifications(
    limit: int = 20,
    page: int = 1,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    notifications = (
        NotificationRepository.get_user_notifications(
            db=db,
            user_id=current_user.id,
            limit=limit,
            page=page,
        )
    )

    return {
        "success": True,
        "page": page,
        "limit": limit,
        "data": notifications,
    }


@router.patch(
    "/{notification_id}/read",
    status_code=status.HTTP_200_OK,
)
def mark_notification_as_read(
    notification_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    from app.models.notification import Notification

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == uuid.UUID(notification_id),
            Notification.user_id == current_user.id,
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    notification.is_read = True

    db.commit()

    return {
        "success": True,
        "message": "Notification marked as read",
    }


@router.post(
    "/read-all",
    status_code=status.HTTP_200_OK,
)
def mark_all_as_read(
    db: Session = Depends(get_db),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user),
):
    from app.models.notification import Notification

    (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False),
        )
        .update(
            {"is_read": True},
            synchronize_session=False,
        )
    )

    db.commit()

    return {
        "success": True,
        "message": "All notifications marked as read",
    }

@router.delete(
    "/{notification_id}",
    status_code=status.HTTP_200_OK,
)
def delete_notification(
    notification_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    from app.models.notification import Notification

    try:
        uuid_obj = uuid.UUID(notification_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid notification ID format",
        )

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == uuid_obj,
            Notification.user_id == current_user.id,
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found",
        )

    db.delete(notification)
    db.commit()

    return {
        "success": True,
        "message": "Notification deleted successfully",
    }
