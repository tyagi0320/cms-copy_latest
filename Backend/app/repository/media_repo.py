from app.models.media import Media

class MediaRepository:
    def __init__(self, db):
        self.db = db

    def create(self, media: Media):
        self.db.add(media)
        self.db.commit()
        self.db.refresh(media)
        return media
