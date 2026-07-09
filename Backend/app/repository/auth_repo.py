from sqlalchemy.orm import Session
from app.models.auth import User, Profile
from app.core.security import hash_password 
from app.models.enums import UserRole

class AuthRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str):
        return self.db.query(User).filter(User.email == email.lower()).first()

    def get_user_by_id(self, user_id):
        return self.db.query(User).filter(User.id == user_id).first()

    # Pass individual fields instead of the schema to keep the Repo decoupled
    def create_verified_user(self, email: str, password_hash: str, role: UserRole, name: str) -> User:
        new_user = User(
            email=email.lower(),
            password_hash=password_hash,
            role=role,
            is_active=True,
            is_verified=True 
        )
    
        self.db.add(new_user)
        self.db.flush() # Flush to get the new_user.id before committing

        new_profile = Profile(user_id=new_user.id, name=name)
        self.db.add(new_profile)
        
        self.db.commit()
        self.db.refresh(new_user)
        return new_user

    def mark_user_verified(self, user_id):
        user = self.db.query(User).filter(User.id == user_id).first()
        if user:
            user.is_verified = True
            self.db.commit()
        return bool(user)
    
    def get_profile(self, user_id):
        return (
            self.db.query(Profile)
            .filter(Profile.user_id == user_id)
            .first()
        )
    
    def update_avatar(
        self,
        user_id,
        avatar_id=None,
        avatar_url=None
    ):
        profile = (
            self.db.query(Profile)
            .filter(Profile.user_id == user_id)
            .first()
        )

        if not profile:
            return None

        if avatar_id:
            profile.avatar_id = avatar_id
            profile.avatar_url = None

        elif avatar_url:
            profile.avatar_url = avatar_url
            profile.avatar_id = None

        self.db.commit()
        self.db.refresh(profile)

        return profile