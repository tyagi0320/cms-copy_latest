from google.oauth2 import id_token
from google.auth.transport import requests
from app.core.config import settings

def verify_google_token(token: str):
    """
    Verifies a Google ID Token sent from the frontend.
    Returns the user's Google profile info if valid, else None.
    """
    try:
        id_info = id_token.verify_oauth2_token(
            token, 
            requests.Request(), 
            settings.GOOGLE_CLIENT_ID
        )
        
        # Inside app/utils/google_auth.py
        if id_info['iss'] not in ['accounts.google.com', 'https://accounts.google.com']:
            return None

            
        return id_info 
        
    except ValueError:
        return None
    
    except Exception:
        return None
