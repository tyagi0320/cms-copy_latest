from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session, joinedload
from app.models.interaction import Comment, PostLike
from app.models.auth import User
from app.models.auth import Profile

class InteractionRepo:

    def create_comment(self, db: Session, post_id: UUID, user_id: UUID, content: str) -> Comment:
        comment = Comment(content=content, post_id=post_id, user_id=user_id)
        db.add(comment)
        db.commit()
        db.refresh(comment)
        return comment

    def get_comment_by_id(self, db: Session, comment_id: UUID) -> Optional[Comment]:
        return db.query(Comment).filter(Comment.id == comment_id).first()

    def delete_comment(self, db: Session, comment: Comment) -> None:
        db.delete(comment)
        db.commit()

    def list_comments_by_post(self, db: Session, post_id: UUID, skip: int = 0, limit: int = 50) -> List[Comment]:
        """Fetches comments for a post along with user profile metadata for the UI."""
        return (
            db.query(Comment)
            .filter(Comment.post_id == post_id)
            .order_by(Comment.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_like(self, db: Session, post_id: UUID, user_id: UUID) -> Optional[PostLike]:
        return db.query(PostLike).filter(PostLike.post_id == post_id, PostLike.user_id == user_id).first()

    def add_like(self, db: Session, post_id: UUID, user_id: UUID) -> PostLike:
        like = PostLike(post_id=post_id, user_id=user_id)
        db.add(like)
        db.commit()
        return like

    def remove_like(self, db: Session, like: PostLike) -> None:
        db.delete(like)
        db.commit()

    # This is for PostDetailPage (will cause N+1 performance error for FeedPage)
    def count_post_likes(self, db: Session, post_id: UUID) -> int:
        return db.query(PostLike).filter(PostLike.post_id == post_id).count()
    
    # This is for PostDetailPage (will cause N+1 performance error for FeedPage)
    def is_post_liked_by_user(self,db: Session, post_id: UUID, user_id: UUID)-> bool:
        return (db.query(PostLike).filter(
            PostLike.post_id==post_id,
            PostLike.user_id==user_id
        ).first()
        is not None)
    
    # This is for PostDetailPage (will cause N+1 performance error for FeedPage)
    def count_post_comments(self,db:Session,post_id: UUID)-> int:
        return (db.query(Comment).filter(
            Comment.post_id==post_id
        ).count()
        )
    
    # This function solves N+1 performance error for FeedPage
    def get_liked_post_ids(self,db:Session,user_id: UUID)-> set[UUID]:
        rows = (db.query(
            PostLike.post_id
        ).filter(
            PostLike.user_id == user_id
        ).all()
        )
        return {
            row.post_id
            for row in rows
        }

