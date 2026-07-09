# from fastapi import Request, HTTPException, status, Depends
# from sqlalchemy.orm import Session
# from app.db.debs import get_db  
# from app.models.auth import UserRole 
# from datetime import datetime
# from zoneinfo import ZoneInfo  

# def get_current_user(request: Request):
#     user = getattr(request.state, "user", None)

#     if not user:
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Not authenticated or token expired"
#         )

#     if getattr(user, "is_suspended", False):
#         local_tz = ZoneInfo("Asia/Kolkata")
#         current_time = datetime.now(local_tz)

#         suspended_until = user.suspended_until
#         if suspended_until and suspended_until.tzinfo is None:
#             suspended_until = suspended_until.replace(tzinfo=local_tz)

#         if suspended_until and current_time > suspended_until:
#             user.is_suspended = False
#             user.suspended_until = None
#             user.suspension_reason = None
#         else:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail="Your account is temporarily suspended. Please contact support."
#             )

#     return user


# def admin_only(user = Depends(get_current_user)):
#     if user.role != UserRole.ADMIN:
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Admin only access!"
#         )
#     return user

# def author_only(user = Depends(get_current_user)):
#     if user.role != UserRole.AUTHOR:
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Author only access!"
#         )
#     return user

# def require_role(*roles):
#     def checker(user = Depends(get_current_user)):
#         if user.role not in roles:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail="Access forbidden"
#             )
#         return user
#     return checker

# # Note: Operational factory function for your routes
# def get_auth_service(db: Session = Depends(get_db)):
#     """Instantiates and returns the AuthService tied to the current DB request lifespan."""
#     from app.repository.auth_repo import AuthRepository
#     from app.services.auth_service import AuthService
    
#     return AuthService(repo=AuthRepository(db))

from fastapi import Request, HTTPException, status, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.debs import get_db
from app.models.auth import UserRole


# ✅ Get current user
def get_current_user(request: Request):
    
    print("REQUEST USER =", request.state.user)

    user = getattr(request.state, "user", None)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )

    # ✅ Suspension check (READ ONLY here)
    if user.is_suspended:
        if user.suspended_until and datetime.utcnow() < user.suspended_until:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is temporarily suspended"
            )

    return user


# ✅ Role-based guards
def admin_only(user=Depends(get_current_user)):
    if user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin only access"
        )
    return user


def author_only(user=Depends(get_current_user)):
    if user.role != UserRole.AUTHOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Author only access"
        )
    return user


def require_role(*roles):
    def checker(user=Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access forbidden"
            )
        return user
    return checker


def get_auth_service(db: Session = Depends(get_db)):
    from app.repository.auth_repo import AuthRepository
    from app.services.auth_service import AuthService

    return AuthService(repo=AuthRepository(db))