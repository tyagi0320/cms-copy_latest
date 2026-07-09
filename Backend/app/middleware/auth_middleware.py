from uuid import UUID

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from sqlalchemy.orm import joinedload

from app.core.security import decode_access_token
from app.db.database import SessionLocal
from app.models.auth import User


class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request.state.user = None
        request.state.token_payload = None

        auth_header = request.headers.get("Authorization")
        print("PATH =", request.url.path)
        print("AUTH HEADER =", auth_header)
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

            try:
                payload = decode_access_token(token)

                user_id = payload.get("sub")

                db = SessionLocal()

                try:
                    user = (
                        db.query(User)
                        .options(
                            joinedload(User.profile)
                        )
                        .filter(
                            User.id == UUID(user_id)
                        )
                        .first()
                    )

                    if user and user.is_active:
                        request.state.user = user
                        request.state.token_payload = payload

                finally:
                    db.close()

            except Exception as e:
                print(
                    f"AuthMiddleware Error: {e}"
                )

                request.state.user = None
                request.state.token_payload = None

        response = await call_next(request)

        return response
    
# from fastapi import Request
# from starlette.middleware.base import BaseHTTPMiddleware
# from app.core.security import decode_access_token
# from app.db.database import SessionLocal
# from app.models.auth import User


# class AuthMiddleware(BaseHTTPMiddleware):
#     async def dispatch(self, request: Request, call_next):
#         request.state.user = None  # ✅ always initialize

#         auth_header = request.headers.get("Authorization")

#         if auth_header and auth_header.startswith("Bearer "):
#             token = auth_header.split(" ")[1]

#             try:
#                 payload = decode_access_token(token)
#                 user_id = payload.get("sub")

#                 db = SessionLocal()
#                 try:
#                     user = db.query(User).filter(User.id == user_id).first()
#                     if user and user.is_active:
#                         request.state.user = user
#                         request.state.token_payload = payload  # ✅ optional optimization
#                 finally:
#                     db.close()

#             except Exception:
#                 # ✅ DO NOT crash request, just treat as unauthenticated
#                 request.state.user = None

#         response = await call_next(request)
#         return response