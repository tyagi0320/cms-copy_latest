from fastapi import APIRouter, Depends, BackgroundTasks, Request, Response, HTTPException
from sqlalchemy.orm import Session

from app.db.debs import get_db
from app.schemas.auth import (
    AuthRegister,
    AuthLogin,
    VerifyOTP,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ResendOTPRequest,
    GoogleAuthRequest
)
from app.repository.auth_repo import AuthRepository
from app.services.auth_service import AuthService
from app.core.security import decode_refresh_token, create_access_token
from app.utils.redis_client import redis_client
from app.core.config import settings
from app.dependencies.auth import get_current_user
from app.schemas.auth import UserRead
from app.schemas.auth import UpdateAvatarRequest
from app.models.auth import User
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.security import HTTPBearer
from fastapi import UploadFile, File
from app.services.blob_service import upload_profile_picture
security = HTTPBearer()

router = APIRouter(prefix="/auth", tags=["Authentication"])


# Dependency
def get_auth_service(db: Session = Depends(get_db)):
    return AuthService(AuthRepository(db))


# REGISTER
@router.post("/register", status_code=201)
async def register(
    data: AuthRegister,
    bg_tasks: BackgroundTasks,
    service: AuthService = Depends(get_auth_service)
):
    return await service.register_user(data, bg_tasks)


# VERIFY OTP
@router.post("/verify-otp")
async def verify_otp(
    data: VerifyOTP,
    service: AuthService = Depends(get_auth_service)
):
    return await service.verify_otp(data)


# RESEND OTP
@router.post("/resend-otp")
async def resend_otp(
    data: ResendOTPRequest,
    bg_tasks: BackgroundTasks,
    service: AuthService = Depends(get_auth_service)
):
    return await service.resend_otp(data.email, bg_tasks)


# LOGIN (SET COOKIE HERE)
@router.post("/login")
async def login(
    response: Response,
    data: AuthLogin,
    service: AuthService = Depends(get_auth_service)
):
    result = await service.login_user(data)

    refresh_token = result.pop("refresh_token")

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=60 * 60 * 24 * 7,
    )

    return result

# ME
@router.get("/me", response_model=UserRead)
async def get_me(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user)
):
    return current_user

# GOOGLE AUTH (SET COOKIE)
@router.post("/google")
async def google_auth(
    response: Response,
    data: GoogleAuthRequest,
    service: AuthService = Depends(get_auth_service)
):
    result = await service.google_auth_callback(data.token_str)

    refresh_token = result.pop("refresh_token")

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=60 * 60 * 24 * 7,
    )

    return result


# REFRESH TOKEN (COOKIE BASED)
@router.post("/refresh")
async def refresh_token(
    request: Request,
    db: Session = Depends(get_db)
):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise HTTPException(
            status_code=401,
            detail="Email or Password Incorrect"
        )

    payload = decode_refresh_token(refresh_token)

    user_id = payload.get("sub")

    stored_token = await redis_client.get_refresh_token(user_id)

    if stored_token != refresh_token:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token"
        )

    repo = AuthRepository(db)

    user = repo.get_user_by_id(user_id)

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account inactive"
        )

    if user.is_suspended:
        raise HTTPException(
            status_code=403,
            detail="Account suspended"
        )

    new_access_token = create_access_token(
        {
            "sub": str(user.id),
            "role": user.role.value,
        }
    )

    return {
        "success": True,
        "access_token": new_access_token,
    }


# LOGOUT
@router.post("/logout")
async def logout(request: Request, response: Response):
    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        try:
            payload = decode_refresh_token(refresh_token)
            user_id = payload.get("sub")

            # remove from Redis
            await redis_client.delete_refresh_token(user_id)
        except Exception:
            pass

    # clear cookie
    response.delete_cookie("refresh_token")

    return {
        "success": True,
        "message": "Logged out successfully"
    }


# FORGOT PASSWORD
@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    service: AuthService = Depends(get_auth_service),
):
    return await service.send_forgot_password_otp(db, data.email,background_tasks)


# RESET PASSWORD
@router.post("/reset-password")
async def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db),
    service: AuthService = Depends(get_auth_service),
):
    return await service.reset_password_with_otp(
        db,
        data.email,
        data.otp,
        data.new_password
    )

# AVATAR SELECT
@router.patch("/avatar")
async def update_avatar(

    payload: UpdateAvatarRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    repo = AuthRepository(db)

    profile = repo.update_avatar(
        user_id=current_user.id,
        avatar_id=payload.avatar_id,
        avatar_url=payload.avatar_url,
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return {
        "success": True,
        "message": "Avatar updated"
    }

# UPLOAD PFP
@router.post("/avatar/upload")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP allowed"
        )

    avatar_url = upload_profile_picture(
        file,
        str(current_user.id)
    )

    repo = AuthRepository(db)

    profile = repo.update_avatar(
        user_id=current_user.id,
        avatar_url=avatar_url
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    return {
        "success": True,
        "avatar_url": avatar_url,
    }
