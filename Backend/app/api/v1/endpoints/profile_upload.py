from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies import get_current_user #type:ignore
from app.models.auth import Profile
from app.services.blob_service import upload_file

router = APIRouter(prefix="/upload", tags=["Profile Upload"])

@router.post("/profile")
async def upload_profile_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    allowed_types = ["image/jpeg", "image/png"]

    if file.content_type not in allowed_types:
        raise HTTPException(400, detail="Invalid file type")

    # Upload
    url = upload_file(file, user_id=str(current_user.id))

    profile = db.query(Profile).filter(
        Profile.user_id == current_user.id
    ).first()

    profile.avatar_url = url
    db.commit()

    return {
        "message": "Avatar updated",
        "avatar_url": url
    }

