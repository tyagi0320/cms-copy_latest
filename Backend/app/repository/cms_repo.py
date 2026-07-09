from typing import List, Optional
from uuid import UUID
from datetime import datetime, timezone
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from app.models.cms import Post, Category, Tag
from app.models.auth import User
from app.models.interaction import (Comment, PostLike)

class CMSRepo:

    def create_post(
        self,
        db: Session,
        title: str,
        content: dict,
        template_id: UUID,
        author_id: UUID,
        category_ids: List[UUID],
        tag_ids: List[UUID]
    ) -> Post:

        post = Post(
            title=title,
            content=content,
            template_id=template_id,
            author_id=author_id,
        )

        if category_ids:
            categories = db.query(Category).filter(Category.id.in_(category_ids)).all()
            post.categories = categories

        if tag_ids:
            tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
            post.tags = tags

        db.add(post)
        db.commit()
        db.refresh(post)
        return post

    def get_post_by_id(self, db: Session, post_id: UUID) -> Optional[Post]:
        return (
            db.query(Post)
            .options(
                joinedload(Post.categories),
                joinedload(Post.tags),
                joinedload(Post.author).joinedload(User.profile)
            )
            .filter(Post.id == post_id, Post.is_deleted == False)
            .first()
        )

    def update_post(
        self,
        db: Session,
        post: Post,
        title: Optional[str] = None,
        content: Optional[dict] = None,
        status: Optional[str] = None,
        category_ids: Optional[List[UUID]] = None,
        tag_ids: Optional[List[UUID]] = None,
    ) -> Post:

        if title is not None:
            post.title = title

        if content is not None:
            post.content = content

        if status is not None:
            post.status = status

        # Replace categories
        if category_ids is not None:
            categories = db.query(Category).filter(Category.id.in_(category_ids)).all()
            post.categories = categories

        # Replace tags
        if tag_ids is not None:
            tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
            post.tags = tags

        db.commit()
        db.refresh(post)
        return post

    def soft_delete_post(self, db: Session, post: Post) -> Post:
        post.is_deleted = True
        db.commit()
        return post

    def hard_delete_post(self,db: Session,post: Post) -> bool:
        db.delete(post)
        db.commit()
        return True
    
    def list_posts(
        self,
        db: Session,
        skip: int = 0,
        limit: int = 10,
        author_id: Optional[UUID] = None,
        status: Optional[str] = None,
    ) -> List[Post]:  # Fixed the return type hint here
        query = db.query(Post).filter(Post.is_deleted == False)

        if author_id:
            query = query.filter(Post.author_id == author_id)

        if status:
            query = query.filter(Post.status == status)

        return (
            query
            .options(
                joinedload(Post.categories),
                joinedload(Post.tags),
                joinedload(Post.author).joinedload(User.profile)

            )
            .offset(skip)
            .limit(limit)
            .all()
        )

    def set_post_status(
        self,
        db: Session,
        post: Post,
        status: str,
        publish: bool = False
    ) -> Post:

        post.status = status

        if publish:
            post.published_at = datetime.now(
                timezone.utc
            )
        else:
            post.published_at = None

        db.commit()
        db.refresh(post)

        return post
    
    def list_posts_with_stats(
    self,
    db: Session,
    skip: int = 0,
    limit: int = 10,
    author_id: Optional[UUID] = None,
    status: Optional[str] = None,
    sort: str = "latest"
):
        query = (
        db.query( Post, func.count(func.distinct(PostLike.user_id)).label("like_count"),
                        func.count(func.distinct(Comment.id)).label("comment_count"),
        )
        .outerjoin(
            PostLike,
            PostLike.post_id == Post.id,
        )
        .outerjoin(
            Comment,
            Comment.post_id == Post.id,
        )
        .filter(
            Post.is_deleted == False
        )
    )

        if author_id:
            query = query.filter(
            Post.author_id == author_id
        )

        if status:
            query = query.filter(
            Post.status == status
        )
        
        query = query.group_by(
            Post.id
        )

        if sort == "likes":
            query = query.order_by(
                func.count(
                    func.distinct(
                        PostLike.user_id
                    )
                ).desc()
            )

        elif sort=="comments":
            query=query.order_by(
                func.count(
                    func.distinct(
                        Comment.id
                    )
                ).desc()
            )    

        elif sort=="popular":
            query=query.order_by(
                (
                func.count(
                    func.distinct(
                        PostLike.user_id
                    )
                )*2
                +
                func.count(
                    func.distinct(
                        Comment.id
                    )
                )*4
            ).desc()
        )
        
        else:
            query = query.order_by(
                Post.published_at.desc()
            )
        
        return (
            query
            .options(
                joinedload(
                    Post.categories
                ),

                joinedload(
                    Post.tags
                ),

                joinedload(
                    Post.author
                ).joinedload(
                    User.profile
                ),
            )        
            .offset(skip)
            .limit(limit)    
            .all()    
    )