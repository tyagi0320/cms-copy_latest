from app.models.media import Media

class MediaService:
    def __init__(self, db):
        self.db = db

    def create_media(self, file_url: str, file_type: str, user_id: str, post_id: str):
        media = Media(
            file_url=file_url,
            file_type=file_type,
            uploaded_by=user_id,
            post_id=post_id
        )
        self.db.add(media)
        self.db.commit()
        self.db.refresh(media)
        return media
