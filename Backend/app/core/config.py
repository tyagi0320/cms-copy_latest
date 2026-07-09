from pydantic_settings import BaseSettings #type:ignore
from pydantic import EmailStr
from typing import Optional

class Settings(BaseSettings):
   
    DATABASE_URL: str

    # SMTP (Gmail)
    SMTP_SERVER: str
    SMTP_PORT: int
    EMAIL_ADDRESS: EmailStr
    EMAIL_PASSWORD: str  # Your App Password

    #Security
    SECRET_KEY: str
    ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES:int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    REFRESH_SECRET_KEY: str 

    
    # COOKIE
    COOKIE_SECURE: bool = True  # True in prod, # False in prod
    COOKIE_SAMESITE: str = "none" # none in prod, lax in local
    COOKIE_DOMAIN: Optional[str] = None

    # Redis 
    REDIS_URL: str 
    
    # Google Auth 
    GOOGLE_CLIENT_ID: Optional[str] = None
    
    #Frontend
    FRONTEND_URL: str
    
    #Azure Storage Blob
    AZURE_CONNECTION_STRING: str
    AZURE_CONTAINER_NAME: str

    #Grok API Key
    GROQ_API_KEY: str

    #Cloudflare Turnstile key
    TURNSTILE_SECRET_KEY: str

    class Config:
        env_file=".env"

settings = Settings()
