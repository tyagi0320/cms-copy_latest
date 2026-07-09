import json
from typing import Optional, Any
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.cms import Template, Post, Tag  
from app.schemas.cms import PostCreate, PostUpdate
from app.repository.cms_repo import CMSRepo
from app.models.auth import UserRole

from app.utils.content_cleaner import clean_content
from app.services.validators.content_validator import validate_content
from app.services.validators.template_validator import validate_template_schema
from app.utils.redis_client import redis_client
from app.repository.interaction_repo import InteractionRepo
from app.services.notification_service import create_and_send_notification
from app.utils.websocket_manager import notification_manager

from app.services.audit_log import AuditLogService
audit_log_service = AuditLogService()

class CMSService:

    def __init__(self):
        self.repo = CMSRepo()
        self.interaction_repo = InteractionRepo()

    def _process_dynamic_tags(self, db: Session, tag_names: list[str]) -> list[UUID]:
        if not tag_names:
            return []

        # 1. Normalize strings: lowercase, strip white space, drop raw hash characters
        normalized_names = {
            name.strip().lower().replace("#", "") 
            for name in tag_names if name.strip()
        }

        if not normalized_names:
            return []

        # 2. Bulk query existing records to minimize I/O load
        existing_tags = db.query(Tag).filter(Tag.name.in_(normalized_names)).all()
        existing_tags_dict = {tag.name: tag for tag in existing_tags}

        tag_ids = []
        new_tags_to_insert = []

        # 3. Separate existing keys from rows needing generation
        for name in normalized_names:
            if name in existing_tags_dict:
                tag_ids.append(existing_tags_dict[name].id)
            else:
                new_tag = Tag(name=name)
                new_tags_to_insert.append(new_tag)

        # 4. Atomically populate missing references into master dictionary
        if new_tags_to_insert:
            db.add_all(new_tags_to_insert)
            db.flush()  # Forces system to populate auto-generated UUID fields
            for tag in new_tags_to_insert:
                tag_ids.append(tag.id)

        return tag_ids
 
    # helper for cache_data
    def _serialize_post(
        self,
        db: Session,
        post: Post,
        current_user_id: UUID | None = None
    ) -> dict:
        profile = None

        if post.author and hasattr(post.author, "profile"):
            profile = post.author.profile

        return {
            "id": str(post.id),
            "title": post.title,
            "content": post.content,
            "status": post.status,
            "author_id": str(post.author_id),
            "author_name": profile.name if profile else None,
            "author_avatar_url": profile.avatar_url if profile else None,
            "author_avatar_id": profile.avatar_id if profile else None,
            "template_id": str(post.template_id) if post.template_id else None,
            "categories": [
                {
                    "id": str(c.id),
                    "name": c.name,
                }
                for c in post.categories
            ],
            "tags": [
                {
                    "id": str(t.id),
                    "name": t.name,
                }
                for t in post.tags
            ],
            "like_count": self.interaction_repo.count_post_likes(
                db, 
                post.id
            ),
            "comment_count": self.interaction_repo.count_post_comments(
                db, 
                post.id
            ),
            "published_at": post.published_at.isoformat() if post.published_at else None,
            "created_at": post.created_at.isoformat(),
            "updated_at": post.updated_at.isoformat(),
            "is_deleted": getattr(post, "is_deleted", False),
        }

    #helper for optimization of FeedPage to solve N+1 query problem 
    def _serialize_post_with_stats(
        self,
        post: Post,
        like_count: int,
        comment_count: int,
        liked_post_ids: set[UUID]
    ):
        profile = None

        if (
            post.author and
            hasattr(
                post.author,
                "profile"
            )
        ):
            profile = (
                post.author.profile
            )

        return {
            "id": str(post.id),

            "title": post.title,

            "content": post.content,

            "status": post.status,

            "author_id": str(
                post.author_id
            ),

            "template_id": str(
                post.template_id
            ),

            "author_name":
                profile.name
                if profile
                else None,

            "author_avatar_url":
                profile.avatar_url
                if profile
                else None,
            
            "author_avatar_id":
                profile.avatar_id
                if profile
                else None,

            "categories": [
                {
                    "id": str(c.id),
                    "name": c.name,
                }
                for c in post.categories
            ],

            "tags": [
                {
                    "id": str(t.id),
                    "name": t.name,
                }
                for t in post.tags
            ],

            "like_count":
                like_count,

            "comment_count":
                comment_count,

            "is_liked_by_me":
                post.id
                in liked_post_ids,

            "published_at":
                post.published_at,

            "created_at":
                post.created_at,

            "updated_at":
                post.updated_at,

            "is_deleted":
                post.is_deleted,
        }

    # create_post
    async def create_post(
        self,
        db: Session,
        data: PostCreate,
        author_id: UUID
    ) -> Post:

        template = db.query(Template).filter(Template.id == data.template_id).first()
        if not template:
            raise Exception("Template not found")

        validate_template_schema(template.schema)

        cleaned_content = clean_content(
            [section.model_dump() for section in data.content]
        )

        # RESOLVE TAG STRINGS: Processes dynamic tags into UUID arrays
        resolved_tag_ids = self._process_dynamic_tags(db, data.tag_names)

        post = self.repo.create_post(
            db=db,
            title=data.title,
            content=cleaned_content,
            template_id=data.template_id,
            author_id=author_id,
            category_ids=data.category_ids,
            tag_ids=resolved_tag_ids  # Dispatches generated IDs to mapping layer
        )

        return post

    # get_post (This post is supposed to be fetched from Redis(cache) instead if of the postgres db)
    async def get_post(self, db: Session, post_id: UUID, current_user_id: UUID):

        cache_key = f"post:{post_id}"

        # 1. Check cache
        cached = await redis_client.client.get(cache_key)
        if cached:
            post_data = json.loads(cached)

            post_data["is_liked_by_me"]=(
                self.interaction_repo.is_post_liked_by_user(
                    db,
                    UUID(post_data["id"]),
                    current_user_id
                )
            )
            return post_data

        # 2. DB fallback
        post = self.repo.get_post_by_id(db, post_id)
        if not post:
            raise Exception("Post not found")

        # 3. Normalize response (IMPORTANT - Serializes Category & Tag entities)
        cache_data = self._serialize_post(
            db,
            post
        )

        # 4. Cache
        await redis_client.client.setex(
            cache_key,
            30, #change it to 300 seconds
            json.dumps(cache_data)
        )

        cache_data["is_liked_by_me"]=(
            self.interaction_repo.is_post_liked_by_user(
                db,
                post.id,
                current_user_id
            )
        )

        # Return SAME shape as cache (avoid inconsistency)
        return cache_data

    # update_post
    async def update_post(
        self,
        db: Session,
        post_id: UUID,
        data: PostUpdate,
        user_id: UUID
    ) -> Post:

        post = self.repo.get_post_by_id(db, post_id)
        if not post:
            raise Exception("Post not found")

        if post.author_id != user_id:
            raise Exception("Not allowed to edit this post")

        cleaned_content = None

        if data.content is not None:
            template = db.query(Template).filter(
                Template.id == post.template_id
            ).first()

            cleaned_content = clean_content(
                [section.model_dump() for section in data.content]
            )

            # validate_content(cleaned_content, template.schema) -> remove this line to get rid of validation error while saving a draft.

        # RESOLVE TAG DELTAS: Updates dynamic taxonomies.
        # Following logic is how backend handles changes (deltas) to our tags when an author edits an existing post. Author might remove/edit previous tags or add new tags as well to their posts.
        resolved_tag_ids = None
        if data.tag_names is not None:
            resolved_tag_ids = self._process_dynamic_tags(db, data.tag_names)

        updated_post = self.repo.update_post(
            db=db,
            post=post,
            title=data.title,
            content=cleaned_content,
            status=data.status.value if data.status else None,
            category_ids=data.category_ids,
            tag_ids=resolved_tag_ids,  # Will overwrite current bindings with new delta list
        )

        # VERY IMPORTANT: cache invalidation
        await redis_client.client.delete(f"post:{post_id}")
        
        # Notification on Post status change via update
        try:
            if data.status:
                is_pub = data.status.value == "published"
                ntype = "POST_PUBLISHED" if is_pub else "POST_DRAFT"
                msg = f"Your post '{updated_post.title}' is now live!" if is_pub else f"Your post '{updated_post.title}' has been moved back to drafts."
                
                await create_and_send_notification(
                    db=db,
                    user_id=str(user_id),
                    sender_id=None,
                    ntype=ntype,
                    title="Post Updated",
                    message=msg,
                    reference_id=str(updated_post.id)
                )
        except Exception as e:
            print(f"Post update notification error: {e}")

        return updated_post

    # publish_post
    async def publish_post(
        self,
        db: Session,
        post_id: UUID,
        user_id: UUID
    ) -> Post:

        post = self.repo.get_post_by_id(db, post_id)
        if not post:
            raise Exception("Post not found")

        if post.author_id != user_id:
            raise Exception("Not allowed to publish this post")
 
        template=db.query(
            Template
        ).filter(Template.id == post.template_id).first()

        validate_content(post.content,template.schema)
        
        updated = self.repo.set_post_status(
            db=db,
            post=post,
            status="published",
            publish=True
        )

        # VERY IMPORTANT: cache invalidation
        await redis_client.client.delete(f"post:{post_id}")
       
        # Notification on explicit Publish
        try:
            await create_and_send_notification(
                db=db,
                user_id=str(user_id),
                sender_id=None,
                ntype="POST_PUBLISHED",
                title="Post Published Successfully",
                message=f"Congratulations! Your post '{updated.title}' is now live on the platform.",
                reference_id=str(updated.id)
            )
        except Exception as e:
            print(f"Post publish notification error: {e}")
        
        return updated

    # soft_delete_post
    async def soft_delete_post(
        self,
        db: Session,
        post_id: UUID,
        current_user: Any
    ):

        post = self.repo.get_post_by_id(db, post_id)
        if not post:
            raise Exception("Post not found")

        if post.author_id != current_user.id and current_user.role!=UserRole.ADMIN:
            raise Exception("Not allowed to delete this post")
        
        author_id = post.author_id
        post_title = post.title

        deleted = self.repo.soft_delete_post(db, post)

        # VERY IMPORTANT: cache invalidation
        await redis_client.client.delete(f"post:{post_id}")

        try:
            # Only trigger if deleted by an admin 
            if current_user.role == UserRole.ADMIN and current_user.id != author_id:
                await create_and_send_notification(
                    db=db,
                    user_id=str(author_id),
                    sender_id=str(current_user.id),
                    ntype="POST_DELETION_BYADMIN",
                    title="Content Removed by Administration",
                    message=f"Your post titled '{post_title}' was deleted by a moderator because it breached community standards.",
                    reference_id=str(post_id)
                )
        except Exception as e:
            print(f"Admin post deletion notification error: {e}")
                  
        return deleted
    
    # hard_delete_post
    async def hard_delete_post(
            self,
            db: Session,
            post_id: UUID,
            current_user: Any
        ):
            post = self.repo.get_post_by_id(
                db,
                post_id
            )

            if not post:
                raise Exception(
                    "Post not found"
                )

            if post.author_id != current_user.id:
                raise Exception( "Not allowed")

            db.delete(post)
            db.commit()

            await redis_client.client.delete(f"post:{post_id}")

            return True

    # unpublish_post    
    async def unpublish_post(
    self,
    db: Session,
    post_id: UUID,
    author_id: UUID
    ):
        post = ( db.query(Post).filter(Post.id == post_id,Post.author_id == author_id).first())

        if not post:
            raise Exception("Post not found")
        post.status = "draft"
        post.published_at = None
        db.commit()
        db.refresh(post)
        return post

    # List posts (from database not cache)
    async def list_posts(
        self,
        db: Session,
        skip: int = 0,
        limit: int = 10,
        author_id: Optional[UUID] = None,
        status: Optional[str] = None,
    ):
        return self.repo.list_posts(
            db=db,
            skip=skip,
            limit=limit,
            author_id=author_id,
            status=status
        )
    
    async def get_published_posts(
        self,
        db: Session,
        current_user_id: UUID,
        skip: int = 0,
        limit: int = 10,
        sort: str="latest"
    ):
        rows = (
            self.repo
            .list_posts_with_stats(
                db,
                skip=skip,
                limit=limit,
                status="published",
                sort=sort
            )
        )

        liked_post_ids = (
            self.interaction_repo
            .get_liked_post_ids(
                db,
                current_user_id
            )
        )

        result = []

        for (
            post,
            like_count,
            comment_count,
        ) in rows:

            result.append(
                self
                ._serialize_post_with_stats(
                    post,
                    like_count,
                    comment_count,
                    liked_post_ids,
                )
            )

        return result
    
    async def get_my_drafts(
        self,
        db: Session,
        current_user_id: UUID,
        skip: int = 0,
        limit: int = 10
    ):
        rows = (
            self.repo
            .list_posts_with_stats(
                db,
                skip=skip,
                limit=limit,
                author_id=current_user_id,
                status="draft",
            )
        )

        liked_post_ids = (
            self.interaction_repo
            .get_liked_post_ids(
                db,
                current_user_id
            )
        )

        return [
            self._serialize_post_with_stats(
                post,
                like_count,
                comment_count,
                liked_post_ids,
            )
            for (
                post,
                like_count,
                comment_count,
            ) in rows
        ]

    async def get_my_published(
        self,
        db: Session,
        current_user_id: UUID,
        skip: int = 0,
        limit: int = 10
    ):
        rows = (
            self.repo
            .list_posts_with_stats(
                db,
                skip=skip,
                limit=limit,
                author_id=current_user_id,
                status="published",
            )
        )

        liked_post_ids = (
            self.interaction_repo
            .get_liked_post_ids(
                db,
                current_user_id
            )
        )

        return [
            self._serialize_post_with_stats(
                post,
                like_count,
                comment_count,
                liked_post_ids,
            )
            for (
                post,
                like_count,
                comment_count,
            ) in rows
        ]