from uuid import uuid4
from app.core.config import settings

def generate_blob_path(filename: str, user_id: str) -> str:
    """Generates a unique blob path using a UUID."""
    file_name = f"{uuid4()}_{filename}"
    return f"{user_id}/{file_name}"

def generate_blob_url(account_name: str, blob_path: str) -> str:
    """Constructs the public URL for the uploaded blob."""
    return f"https://{account_name}.blob.core.windows.net/{settings.AZURE_CONTAINER_NAME}/{blob_path}"

def generate_profile_picture_blob_path( filename: str, user_id: str) -> str:
    file_name = f"{uuid4()}_{filename}"
    return f"profile-pictures/{user_id}/{file_name}"