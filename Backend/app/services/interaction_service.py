from typing import Any
from uuid import UUID
from sqlalchemy.orm import Session
from app.repository.interaction_repo import InteractionRepo
from app.models.cms import Post
from app.models.interaction import Comment  
from app.schemas.interaction import CommentCreate, LikeResponse
from app.models.auth import UserRole

from app.services.notification_service import create_and_send_notification


class InteractionService:
    def __init__(self):
        self.repo = InteractionRepo()

    def _verify_post_exists(self, db: Session, post_id: UUID) -> Post:
        """Verifies post state and returns the model instance for tracking target authorship metadata."""
        post = db.query(Post).filter(Post.id == post_id, Post.is_deleted == False).first()
        if not post:
            raise ValueError("Target post does not exist or has been deleted")
        if post.status != "published":
            raise ValueError("Interaction forbidden: Content asset is still saved as a draft.")
        return post
    
    async def add_comment(self, db: Session, post_id: UUID, user_id: UUID, data: CommentCreate) -> dict:
        """Saves a comment row and fires an immediate alert to the post author."""
        target_post = self._verify_post_exists(db, post_id)
        
        # 1. Create the comment record using the repository
        comment = self.repo.create_comment(db, post_id, user_id, data.content)
        
        # 2. Fetch the newly written comment from DB along with relationships loaded
        fresh_comment = (
            db.query(Comment)
            .filter(Comment.id == comment.id)
            .first()
        )
        
        profile = None
        user_display_name = "Someone"
        if fresh_comment and fresh_comment.user and hasattr(fresh_comment.user, 'profile'):
            profile = fresh_comment.user.profile
            if profile and getattr(profile, "name", None):
                user_display_name = profile.name
            
        # NOTIFICATION: COMMENT EVENT
        try:
            # Only alert the author if someone else left the comment
            if target_post.author_id != user_id:
                await create_and_send_notification(
                    db=db,
                    user_id=str(target_post.author_id),  # Target recipient
                    sender_id=str(user_id),              # Comment author
                    ntype="COMMENT_EVENT",
                    title="New Comment on Your Post",
                    message=f"{user_display_name} commented on your post '{target_post.title}': \"{data.content[:40]}...\"",
                    reference_id=str(target_post.id)
                )
        except Exception as e:
            print(f"Comment event real-time alert error: {e}")

        return self._format_comment_response(fresh_comment, fresh_comment.user, profile)

    async def remove_comment(self, db: Session, comment_id: UUID, current_user: Any) -> None:
        """Clears a comment and alerts the author if removed by an administrator."""
        comment = self.repo.get_comment_by_id(db, comment_id)
        if not comment:
            raise ValueError("Comment not found")
        if comment.user_id != current_user.id and current_user.role != UserRole.ADMIN:
            raise PermissionError("Unauthorized modification attempt")
        
        comment_author_id = comment.user_id
        comment_text_snippet = getattr(comment, "content", "")[:30]
        comment_post_id = comment.post_id

        # Delete from repository
        self.repo.delete_comment(db, comment)

        # NOTIFICATION: ADMIN MODERATION REMOVAL
        try:
            # Trigger only if an admin cleans up a comment belonging to someone else
            if current_user.role == UserRole.ADMIN and current_user.id != comment_author_id:
                await create_and_send_notification(
                    db=db,
                    user_id=str(comment_author_id),
                    sender_id=str(current_user.id),
                    ntype="COMMENT_DELETION_BYADMIN",
                    title="Comment Removed by Admin",
                    message=f"Your comment \"{comment_text_snippet}...\" was removed by a moderator for violating community rules.",
                    reference_id=str(comment_post_id)
                )
        except Exception as e:
            print(f"Admin comment deletion warning error: {e}")

    async def get_post_comments(self, db: Session, post_id: UUID, skip: int, limit: int) -> list[dict]:
        self._verify_post_exists(db, post_id)
        comments = self.repo.list_comments_by_post(db, post_id, skip, limit)
        
        formatted_list = []
        for c in comments:
            profile = c.user.profile if c.user and hasattr(c.user, 'profile') else None
            formatted_list.append(self._format_comment_response(c, c.user, profile))
        return formatted_list

    async def toggle_like(self, db: Session, post_id: UUID, user_id: UUID) -> LikeResponse:
        """Toggles a like mutation row and notifies the author if liked."""
        target_post = self._verify_post_exists(db, post_id)
        existing_like = self.repo.get_like(db, post_id, user_id)
        
        if existing_like:
            self.repo.remove_like(db, existing_like)
            is_liked = False
        else:
            self.repo.add_like(db, post_id, user_id)
            is_liked = True

        total_likes = self.repo.count_post_likes(db, post_id)

        # NOTIFICATION: LIKE EVENT
        try:
            # Only trigger if it is a fresh like and not an unlike action, from someone else
            if is_liked and target_post.author_id != user_id:
                # Fetch acting user profile info to find their display name
                from app.models.auth import User  # Adjust path to match your layout
                actor = db.query(User).filter(User.id == user_id).first()
                actor_name = "Someone"
                if actor and hasattr(actor, 'profile') and actor.profile:
                    actor_name = getattr(actor.profile, "name", "Someone")

                await create_and_send_notification(
                    db=db,
                    user_id=str(target_post.author_id),
                    sender_id=str(user_id),
                    ntype="LIKE_EVENT",
                    title="New Interaction",
                    message=f"{actor_name} liked your post '{target_post.title}'.",
                    reference_id=str(target_post.id)
                )
        except Exception as e:
            print(f"Like system messaging broadcast alert error: {e}")

        return LikeResponse(post_id=post_id, total_likes=total_likes, is_liked_by_me=is_liked)

    def _format_comment_response(self, comment, user, profile) -> dict:
        user_detail = None
        if user and profile:
            user_detail = {
                "id": str(user.id),
                "name": profile.name,
                "avatar_url": profile.avatar_url,
                "avatar_id": profile.avatar_id,
            }
        return {
            "id": comment.id,
            "content": comment.content,
            "post_id": comment.post_id,
            "user_id": comment.user_id,
            "user_detail": user_detail,
            "created_at": comment.created_at
        }
