import random
from datetime import datetime, timezone, timedelta
from fastapi import HTTPException, BackgroundTasks
from uuid import UUID
from typing import Any
from sqlalchemy.orm import Session
from fastapi import BackgroundTasks
from app.repository.auth_repo import AuthRepository
from app.utils.redis_client import redis_client
from app.utils.email import send_otp_email,send_resendotp_email,send_resetpassotp_email,send_suspension_email
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token
)
from app.schemas.auth import AuthRegister, AuthLogin, VerifyOTP
from app.models.auth import User
from app.models.cms import Post
from app.models.interaction import Comment,PostLike
from app.utils.websocket_manager import notification_manager
from app.services.notification_service import create_and_send_notification
from app.utils.google_auth import verify_google_token
from app.models.enums import UserRole


class AuthService:
    def __init__(self, repo: AuthRepository):
        self.repo = repo

    #  OTP generator
    def generate_otp(self):
        return str(random.randint(100000, 999999))

    #  REGISTER (Staged in Redis)
    async def register_user(self, data: AuthRegister, bg_tasks: BackgroundTasks):
        email = data.email.lower()

        if self.repo.get_user_by_email(email):
            raise HTTPException(status_code=400, detail="Email already registered")

        limit_key = f"rl:reg:{email}"
        if await redis_client.is_rate_limited(limit_key, limit=50, window=3600):
            raise HTTPException(status_code=429, detail="Too many attempts")

        otp = self.generate_otp()
        
        pending_user_data = {
            "email": email,
            "password_hash": hash_password(data.password),
            "role": data.role.value if hasattr(data.role, 'value') else data.role,
            "name": data.name,
            "otp": otp
        }

        await redis_client.set_pending_registration(email, pending_user_data, ttl=300)

        bg_tasks.add_task(
            send_otp_email,
            email,
            "Verify your account",
            {
                "title": "Verify Your Account",
                "name": data.name,
                "message": "Thank you for joining our CMS platform. Use the following verification OTP to activate your account registration profile safely.",
                "otp": otp
            }
        )

        return {"success": True, "message": "OTP sent"}

    #  VERIFY OTP (Saves to DB on success)
    async def verify_otp(self, data: VerifyOTP):
        email = data.email.lower()

        pending_data = await redis_client.get_pending_registration(email)
        if not pending_data:
            raise HTTPException(status_code=400, detail="Registration expired or OTP invalid")
        
        if pending_data["otp"] != data.otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")
        
        if self.repo.get_user_by_email(email):
            await redis_client.delete_pending_registration(email)
            raise HTTPException(status_code=400, detail="Email already registered")
        
        user = self.repo.create_verified_user(
            email=pending_data["email"],
            password_hash=pending_data["password_hash"],
            role=pending_data["role"],
            name=pending_data["name"]
        )
        
        await redis_client.delete_pending_registration(email)

        try:
            await create_and_send_notification(
                db=self.repo.db,
                user_id=str(user.id),
                sender_id=None,
                ntype="WELCOME",
                title="Welcome!",
                message="Start exploring 🚀"
            )
        except Exception:
            pass

        return {"success": True, "message": "Verified"}

    #  LOGIN (CORE AUTH)
    async def login_user(self, data: AuthLogin):
        email = data.email.lower()

        limit_key = f"rl:login:{email}"
        if await redis_client.is_rate_limited(limit_key, limit=50, window=3600):
            raise HTTPException(status_code=429, detail="Too many attempts")

        user = self.repo.get_user_by_email(email)

        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        if not user.is_verified:
            raise HTTPException(status_code=403, detail="Email not verified")

        if user.is_suspended:
            current_time = datetime.now(timezone.utc).replace(tzinfo=None)
            
            if user.suspended_until and user.suspended_until > current_time:
                    time_left = user.suspended_until - current_time
                    hours_left = max(1, int(time_left.total_seconds() / 3600))
                    unit = "hour" if hours_left == 1 else "hours"
                    raise HTTPException(
                    status_code=403, 
                    detail=f"Account suspended. Try again in {hours_left} {unit}."
                )
            else:
                # Suspension has safely expired
                user.is_suspended = False
                user.suspended_until = None
                user.suspension_reason = None

                 # RESTORE POSTS: Make them visible on the feed again
                self.repo.db.query(Post).filter(Post.author_id == user.id).update(
                    {"is_deleted": False}, 
                    synchronize_session=False
                )

                # RESTORE COMMENTS: Strip away the suspension tracking prefix tag
                user_comments = self.repo.db.query(Comment).filter(Comment.user_id == user.id).all()


                for comment in user_comments:
                    if "user has been suspended" in comment.content.lower():
                        comment.content = comment.content.replace("[Content hidden. User has been suspended.]", "")
                        comment.content = comment.content.strip()

                self.repo.db.commit()

        token_data = {
            "sub": str(user.id),
            "role": user.role.value
        }

        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token({
            "sub": str(user.id),
            "role": user.role.value
        })

        await redis_client.set_refresh_token(
            str(user.id),
            refresh_token,
            60 * 60 * 24 * 7
        )

        return {
            "success": True,
            "access_token": access_token,
            "refresh_token": refresh_token
        }

    #  GOOGLE AUTH (Uses create_verified_user)
    async def google_auth_callback(self, token_str: str):
        id_info = verify_google_token(token_str)
        if not id_info:
            raise HTTPException(status_code=401, detail="Invalid Google token")

        email = id_info.get("email")
        name = id_info.get("name") or "Google User"

        if not email:
            raise HTTPException(status_code=400, detail="Email not provided")

        email = email.lower()
        user = self.repo.get_user_by_email(email)

        if not user:
            user = self.repo.create_verified_user(
                email=email,
                password_hash=None,
                role=UserRole.AUTHOR,
                name=name
            )
            # Trigger welcome notification ONLY on their very first sign-up
            try:
                await create_and_send_notification(
                    db=self.repo.db,
                    user_id=str(user.id),
                    sender_id=None,
                    ntype="WELCOME",
                    title="Welcome!",
                    message="Start exploring 🚀"
                )
            except Exception:
                pass  

            if user.is_suspended:
                current_time = datetime.now(timezone.utc).replace(tzinfo=None)
            
            if user.suspended_until and user.suspended_until > current_time:
                    time_left = user.suspended_until - current_time
                    hours_left = max(1, int(time_left.total_seconds() / 3600))
                    unit = "hour" if hours_left == 1 else "hours"
                    raise HTTPException(
                    status_code=403, 
                    detail=f"Account suspended. Try again in {hours_left} {unit}."
                )
            else:
                # Suspension has safely expired
                user.is_suspended = False
                user.suspended_until = None
                user.suspension_reason = None

                 # RESTORE POSTS: Make them visible on the feed again
                self.repo.db.query(Post).filter(Post.author_id == user.id).update(
                    {"is_deleted": False}, 
                    synchronize_session=False
                )

                # RESTORE COMMENTS: Strip away the suspension tracking prefix tag
                user_comments = self.repo.db.query(Comment).filter(Comment.user_id == user.id).all()


                for comment in user_comments:
                    if "user has been suspended" in comment.content.lower():
                        comment.content = comment.content.replace("[Content hidden. User has been suspended.]", "")
                        comment.content = comment.content.strip()

                self.repo.db.commit()


        token_data = {
            "sub": str(user.id),
            "role": user.role.value
        }

        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token({
            "sub": str(user.id),
            "role": user.role.value
        })
        await redis_client.set_refresh_token(
            str(user.id),
            refresh_token,
            60 * 60 * 24 * 7
        )

        return {
            "success": True,
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": {
                "id": str(user.id),
                "email": user.email,
                "role": user.role.value,
                "profile": {
                    "name": name,
                    "avatar_url": id_info.get("picture")
                }
            }
        }

    #  RESEND OTP (Pulls correctly from Redis cache payload)
    async def resend_otp(self, email: str, bg_tasks: BackgroundTasks):
        email = email.lower()

        limit_key = f"rl:resend:{email}"
        if await redis_client.is_rate_limited(limit_key, limit=2, window=600):
            raise HTTPException(status_code=429, detail="Wait before resending")

        pending_data = await redis_client.get_pending_registration(email)
        if not pending_data:
            raise HTTPException(status_code=400, detail="Staged registration data expired. Please register again.")

        new_otp = self.generate_otp()
        pending_data["otp"] = new_otp
        
        await redis_client.set_pending_registration(email, pending_data, ttl=300)

        bg_tasks.add_task(
            send_resendotp_email,
            email,
            "Resend OTP",
            {
                "title": "Your new verification OTP",
                "name": pending_data["name"],
                "message": "We received an application requesting a fresh validation code. Please process your verification step using the code generated below.",
                "otp": new_otp
            }
        )

        return {"success": True, "message": "New OTP sent"}
    
    #  FORGOT PASSWORD (REDIS ONLY)
    async def send_forgot_password_otp(self, db: Session, email: str, bg_tasks: BackgroundTasks):
        email = email.lower()

        user = db.query(User).filter(User.email == email).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        otp = self.generate_otp()
        await redis_client.set_otp(email, otp, ttl=600)

        # Swapped to use bg_tasks to keep the API responsive
        bg_tasks.add_task(
            send_resetpassotp_email,
            email,
            "OTP to Reset Password",
            {
                "title": "Reset Your Password",
                "name": email.split('@')[0],
                "message": "Use the following OTP to reset your password",
                "otp": otp
            }
        )

        return {"success": True, "message": "OTP sent"}

    #  RESET PASSWORD (REDIS BASED)
    async def reset_password_with_otp(self, db: Session, email: str, otp: str, new_password: str):
        email = email.lower()

        stored_otp = await redis_client.get_otp(email)

        if not stored_otp or stored_otp != otp:
            raise HTTPException(status_code=400, detail="Invalid OTP")

        user = db.query(User).filter(User.email == email).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        user.password_hash = hash_password(new_password)
        db.commit()

        await redis_client.delete_otp(email)

        return {"success": True, "message": "Password reset successful"}

    #  SUSPEND USER
    async def suspend_user_account(
        self, db: Session, target_user_id: UUID, reason: str, hours: int, bg_tasks: BackgroundTasks
    ) -> dict:

        user = db.query(User).filter(User.id == target_user_id).first()

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        user.is_suspended = True
        user.suspension_reason = reason
        
        user.suspended_until = (datetime.now(timezone.utc) + timedelta(hours=hours)).replace(tzinfo=None)
        
         # SOFT DELETE CONTENT: Mark all posts published by the suspended user as deleted
        db.query(Post).filter(Post.author_id == target_user_id).update(
            {"is_deleted": True}, 
            synchronize_session=False
        )

        # SAFE MASKING: Loops through and appends a prefix so text is NEVER lost
        comments = db.query(Comment).filter(Comment.user_id == target_user_id).all()
        for comment in comments:
            if not comment.content.startswith("[Content hidden. User has been suspended.]"):
                # Keeps the original comment.content safe at the end!
                comment.content = f"[Content hidden. User has been suspended.] {comment.content}"


        # 4. REDUCE LIKE COUNT: Wipe the records completely out of the composite key table
        # This will automatically lower the count results for feed metrics
        db.query(PostLike).filter(PostLike.user_id == target_user_id).delete(
            synchronize_session=False
        )
        db.commit()
        db.refresh(user)
        
        unit = "hour" if hours == 1 else "hours"
       
        # Dispatched via background tasks to prevent blocking API responses
        bg_tasks.add_task(
            send_suspension_email,
            user.email,
           "Account Suspended Notice",
            {
                "title": "Account Access Restricted",
                "name": "User",
                "message": "An administrative review flag has temporarily limited your user platform interaction rights due to a policy compliance mismatch.",
                "reason": reason,
                "duration": f"{hours} {unit}"
            }
        )

        # Clear websocket session instances for security isolation
        await notification_manager.evict_user(str(user.id))

        return {
            "success": True,
            "message": "User suspended",
            "data": {
                "reason": reason,
                "until": user.suspended_until.isoformat()
            }
        }
    
    async def manually_unsuspend_user(self, db: Session, target_user_id: UUID) -> dict:
        """
        Call this function whenever an admin lifts a suspension manually,
        or call it from your admin API routes to guarantee complete data restoration.
        """

        user = db.query(User).filter(User.id == target_user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        user.is_suspended = False
        user.suspended_until = None
        user.suspension_reason = None

        # RESTORE POSTS: Re-activate all soft-deleted posts instantly
        db.query(Post).filter(Post.author_id == target_user_id).update(
            {"is_deleted": False}, 
            synchronize_session=False
        )

        # RESTORE COMMENTS: Loop through and pull the mask away in memory
        user_comments = db.query(Comment).filter(Comment.user_id == target_user_id).all()
        for comment in user_comments:
            if "user has been suspended" in comment.content.lower():
                # Handle the variation with the trailing space first
                comment.content = comment.content.replace("[Content hidden. User has been suspended.] ", "")
                # Handle the variation without the trailing space
                comment.content = comment.content.replace("[Content hidden. User has been suspended.]", "")
                comment.content = comment.content.strip()

        db.commit()
        return {"success": True, "message": "User and all related assets successfully restored."}

