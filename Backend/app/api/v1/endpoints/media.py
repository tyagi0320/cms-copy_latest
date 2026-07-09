from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Form
from fastapi.security import HTTPBearer
from sqlalchemy import desc
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.debs import get_db 
from app.dependencies.auth import get_current_user
from app.models.media import Media
from app.models.cms import Post
from app.services.blob_service import upload_file

MAX_VIDEO_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB

router = APIRouter(prefix="/media", tags=["Media"], dependencies=[Depends(HTTPBearer())])

@router.post("/")
def upload_media(
    post_id: UUID = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    allowed_types = ["image/jpeg", "image/png", "video/mp4", "video/webm"]

    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type")

    if file.content_type and file.content_type.startswith("video/"):
        file.file.seek(0, 2)
        size = file.file.tell()
        file.file.seek(0)
        if size > MAX_VIDEO_SIZE_BYTES:
            raise HTTPException(status_code=400, detail="Video file size must not exceed 5 MB")

    # Verify post exists
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Ownership check
    if post.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    
    # STATUS CHECK
    if post.status != "draft":
        raise HTTPException(
            status_code=400,
            detail=f"Post is '{post.status}'. Change it to 'draft' to upload media."
        )

    # Upload to blob
    url = upload_file(file, user_id=str(current_user.id))

    # Save in DB
    media = Media(
        file_url=url,
        file_type=file.content_type,
        post_id=post_id,
        uploaded_by=current_user.id
    )

    db.add(media)
    db.commit()
    db.refresh(media)

    return {
        "message": "Upload successful",
        "media_id": media.id,
        "url": media.file_url
    }

@router.get("/post/{post_id}")
def get_post_media(
    post_id: UUID,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Optional: Add an ownership/access check here if post media shouldn't be public
    media = db.query(Media).filter(Media.post_id == post_id).all()
    return media

@router.get("/")
def get_my_media(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    media = db.query(Media).filter(Media.uploaded_by == current_user.id).order_by(desc(Media.created_at)).all()
    return media

@router.put("/{media_id}")
def update_media(
    media_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    media = db.query(Media).filter(Media.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")

    if media.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")
    
    if file.content_type and file.content_type.startswith("video/"):
        file.file.seek(0, 2)
        size = file.file.tell()
        file.file.seek(0)
        if size > MAX_VIDEO_SIZE_BYTES:
            raise HTTPException(status_code=400, detail="Video file size must not exceed 5 MB")

    # Safe check for post status assuming relationship exists
    post = db.query(Post).filter(Post.id == media.post_id).first()
    if post and post.status != "draft":
        raise HTTPException(
            status_code=400,
            detail=f"Post is '{post.status}'. Change it to 'draft' to update media."
        )

    # Upload new file
    url = upload_file(file, user_id=str(current_user.id))

    # Update DB
    media.file_url = url
    media.file_type = file.content_type

    db.commit()
    db.refresh(media)

    return {
        "message": "Media updated",
        "url": media.file_url
    }

@router.delete("/{media_id}")
def delete_media(
    media_id: UUID,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    media = db.query(Media).filter(Media.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")

    if media.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    db.delete(media)
    db.commit()

    return {
        "message": "Media deleted"
    }
