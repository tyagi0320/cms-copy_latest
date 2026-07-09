import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import jwt, JWTError
from fastapi import HTTPException, status
import httpx
from app.core.config import settings

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

TURNSTILE_VERIFY_URL = "https://cloudflare.com"

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

import uuid

def create_access_token(data: dict) -> str:
    to_encode = data.copy()

    now = datetime.utcnow()
    expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({
        "exp": expire,
        "iat": now,
        "jti": str(uuid.uuid4()),
        "type": "access",
    })

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()

    now = datetime.utcnow()
    expire = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

    to_encode.update({
        "exp": expire,
        "iat": now,
        "jti": str(uuid.uuid4()),
        "type": "refresh",
    })

    return jwt.encode(to_encode, settings.REFRESH_SECRET_KEY, algorithm=settings.ALGORITHM)


def _validate_token_payload(payload: dict, expected_type: str):
    if payload.get("type") != expected_type:
        raise HTTPException(status_code=401, detail="Invalid token type")

    if "sub" not in payload:
        raise HTTPException(status_code=401, detail="Token missing subject")

    return payload

def decode_access_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
        return _validate_token_payload(payload, "access")

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token",
        )

def decode_refresh_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.REFRESH_SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
        return _validate_token_payload(payload, "refresh")

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

def create_email_verification_token(data: dict):
    payload = data.copy()
    now = datetime.utcnow()

    payload.update({
        "exp": now + timedelta(minutes=15),
        "iat": now,
        "type": "email_verification",
    })

    return jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

def decode_email_verification_token(token: str):
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        if payload.get("type") != "email_verification":
             raise HTTPException(status_code=400, detail="Invalid token type")
        return payload
    except JWTError:
        raise HTTPException(status_code=400, detail="Invalid or expired verification token")

async def verify_turnstile_token(token: str, client_ip: str | None = None) -> bool:
    """
    Verifies the Turnstile token with Cloudflare's API using central settings.
    """
    if not settings.TURNSTILE_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Server configuration error: Missing Captcha Secret Key."
        )

    data = {
        "secret": settings.TURNSTILE_SECRET_KEY,
        "response": token,
    }
    if client_ip:
        data["remoteip"] = client_ip

    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(TURNSTILE_VERIFY_URL, data=data)
            result = response.json()
            return result.get("success", False)
        except httpx.HTTPError:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Captcha validation system temporarily unavailable."
            )
        