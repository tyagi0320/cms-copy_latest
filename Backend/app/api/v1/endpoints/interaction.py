from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from app.db.debs import get_db
from app.dependencies.auth import get_current_user
from app.services.interaction_service import InteractionService
from app.schemas.interaction import CommentCreate, LikeToggle
from fastapi.security import HTTPBearer

router = APIRouter(prefix="/interactions", tags=["Interactions"], dependencies=[Depends(HTTPBearer())])
service = InteractionService()

@router.post("/posts/{post_id}/comments")
async def add_comment(post_id: UUID, data: CommentCreate, db: Session = Depends(get_db), user = Depends(get_current_user)):
    try:
        res = await service.add_comment(db, post_id, user.id, data)
        return {"success": True, "data": res, "message": "Comment posted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail={"success": False, "error": {"code": "NOT_FOUND", "message": str(e)}})

@router.get("/posts/{post_id}/comments")
async def get_comments(post_id: UUID, skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    try:
        res = await service.get_post_comments(db, post_id, skip, limit)
        return {"success": True, "data": res, "message": "Comments fetched"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail={"success": False, "error": {"code": "NOT_FOUND", "message": str(e)}})

@router.delete("/comments/{comment_id}")
async def delete_comment(comment_id: UUID, db: Session = Depends(get_db), user = Depends(get_current_user)):
    try:
        await service.remove_comment(db, comment_id, user)
        return {"success": True, "data": {}, "message": "Comment deleted successfully!"}
    except PermissionError as e:
        raise HTTPException(status_code=403, detail={"success": False, "error": {"code": "FORBIDDEN", "message": str(e)}})
    except ValueError as e:
        raise HTTPException(status_code=404, detail={"success": False, "error": {"code": "NOT_FOUND", "message": str(e)}})

@router.post("/likes/toggle")
async def toggle_like(data: LikeToggle, db: Session = Depends(get_db), user = Depends(get_current_user)):
    try:
        res = await service.toggle_like(db, data.post_id, user.id)
        return {"success": True, "data": res.model_dump(), "message": "Like status updated"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail={"success": False, "error": {"code": "NOT_FOUND", "message": str(e)}})
