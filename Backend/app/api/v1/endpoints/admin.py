from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from typing import List
from pydantic import BaseModel

from app.db.debs import get_db
from app.dependencies.auth import admin_only, get_auth_service
from app.models.auth import User
from app.models.cms import Post, Tag
from app.models.interaction import PostLike
from app.models.interaction import Comment  
from app.models.report import Report, ReportStatusEnum, ViolationTypeEnum
from app.models.audit_log import AdminAuditLog
from app.models.base import post_tags
from fastapi.security import HTTPBearer

from app.services.cms_service import CMSService
from app.services.auth_service import AuthService
from app.services.interaction_service import InteractionService
from app.services.audit_log import AuditLogService 
from app.schemas.audit_log import AuditLogResponse
from app.utils.websocket_manager import notification_manager
from app.dependencies.auth import get_current_user
from app.models.auth import UserRole

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(HTTPBearer())])

# Initialize services
cms_service = CMSService()
interaction_service = InteractionService()
audit_log_service = AuditLogService() 

# Quick validation schemas
class ReportActionPayload(BaseModel):
    reason: str
    report_id: UUID | None = None

# --- Core User & Content Analytics ---

@router.get("/authors")
def get_all_authors(
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    authors = db.query(User).filter(User.role == "author").all()

    return [
        {
            "id": str(user.id),
            "name": user.profile.name if user.profile else None,
            "email": user.email,
            "role": user.role.value if hasattr(user.role, 'value') else user.role,
            "is_active": user.is_active,
            "is_suspended": user.is_suspended,
            "suspended_until": user.suspended_until.isoformat() if user.suspended_until else None,
            "suspension_reason": user.suspension_reason,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        }
        for user in authors
    ]


@router.get("/users")
def get_all_users(
    role: str | None = None,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch all users with optional role filter."""
    query = db.query(User)
    
    if role:
        query = query.filter(User.role == role)
    
    users = query.all()
    
    return [
        {
            "id": str(user.id),
            "name": user.profile.name if user.profile else None,
            "email": user.email,
            "role": user.role.value if hasattr(user.role, 'value') else user.role,
            "is_active": user.is_active,
            "is_suspended": user.is_suspended,
            "suspended_until": user.suspended_until.isoformat() if user.suspended_until else None,
            "suspension_reason": user.suspension_reason,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        }
        for user in users
    ]


@router.get("/posts")
def get_all_posts(
    status: str | None = None,
    is_deleted: bool | None = None,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch all posts with optional filters."""
    query = db.query(Post)
    
    if status:
        query = query.filter(Post.status == status)
    if is_deleted is not None:
        query = query.filter(Post.is_deleted == is_deleted)
    
    posts = query.order_by(Post.created_at.desc()).all()
    
    return [
        {
            "id": str(post.id),
            "title": post.title,
            "content": post.content,
            "status": post.status,
            "author_id": str(post.author_id),
            "author": {
                "id": str(post.author.id),
                "email": post.author.email,
                "profile": {"name": post.author.profile.name} if post.author.profile else None
            } if post.author else None,
            "template_id": str(post.template_id),
            "categories": [{"id": str(cat.id), "name": cat.name} for cat in post.categories],
            "tags": [{"id": str(tag.id), "name": tag.name} for tag in post.tags],
            "published_at": post.published_at.isoformat() if post.published_at else None,
            "created_at": post.created_at.isoformat(),
            "updated_at": post.updated_at.isoformat(),
            "is_deleted": post.is_deleted,
        }
        for post in posts
    ]

@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_admin_audit_logs(
    action_filter: str | None = None,
    violation_filter: str | None = None,
    limit: int = 100,
    skip: int = 0,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch system-wide administrative audit logs for compliance oversight."""
    query = db.query(AdminAuditLog)
    if action_filter:
        query = query.filter(AdminAuditLog.action == action_filter)
    if violation_filter:
        query = query.filter(AdminAuditLog.violation_type == violation_filter)
        
    logs = query.order_by(AdminAuditLog.created_at.desc()).offset(skip).limit(limit).all()
    return [AuditLogResponse.model_validate(log) for log in logs]

# --- User Reports Management ---

@router.get("/reports")
def get_all_reports(
    status: ReportStatusEnum | None = None,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch user-submitted violation reports, optionally filterable by status."""
    query = db.query(Report)
    if status:
        query = query.filter(Report.status == status)
    reports = query.order_by(Report.created_at.desc()).all()
    
    return [
        {
            "id": str(report.id),
            "reporter_id": str(report.reporter_id),
            "reporter": {
                "id": str(report.reporter.id),
                "email": report.reporter.email,
                "name": report.reporter.profile.name if report.reporter.profile else None,
            } if report.reporter else None,
            "reported_user_id": str(report.reported_user_id) if report.reported_user_id else None,
            "reported_user": {
                "id": str(report.reported_user.id),
                "email": report.reported_user.email,
                "name": report.reported_user.profile.name if report.reported_user.profile else None,
            } if report.reported_user else None,
            "target_type": report.target_type,
            "target_id": str(report.target_id),
            "violation_type": report.violation_type.value,
            "details": report.details,
            "status": report.status.value,
            "created_at": report.created_at.isoformat(),
        }
        for report in reports
    ]

@router.get("/reports/content/{target_type}/{target_id}")
def get_reported_content(
    target_type: str,
    target_id: UUID,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch the reported content (post or comment) for admin review."""
    if target_type.upper() == "POST":
        post = db.query(Post).filter(Post.id == target_id).first()
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return {
            "type": "POST",
            "id": str(post.id),
            "title": post.title,
            "content": post.content,
            "status": post.status,
            "author": {
                "id": str(post.author.id),
                "email": post.author.email,
                "name": post.author.profile.name if post.author.profile else None,
            } if post.author else None,
            "categories": [{"id": str(cat.id), "name": cat.name} for cat in post.categories],
            "tags": [{"id": str(tag.id), "name": tag.name} for tag in post.tags],
            "is_deleted": post.is_deleted,
            "created_at": post.created_at.isoformat(),
            "published_at": post.published_at.isoformat() if post.published_at else None,
        }
    elif target_type.upper() == "COMMENT":
        comment = db.query(Comment).filter(Comment.id == target_id).first()
        if not comment:
            raise HTTPException(status_code=404, detail="Comment not found")
        return {
            "type": "COMMENT",
            "id": str(comment.id),
            "content": comment.content,
            "author": {
                "id": str(comment.user.id),
                "email": comment.user.email,
                "name": comment.user.profile.name if comment.user.profile else None,
            } if comment.user else None,
            "post_id": str(comment.post_id),
            "post_title": comment.post.title if comment.post else None,
            "created_at": comment.created_at.isoformat(),
        }
    elif target_type.upper() == "USER":
        user = db.query(User).filter(User.id == target_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "type": "USER",
            "id": str(user.id),
            "email": user.email,
            "name": user.profile.name if user.profile else None,
            "role": user.role.value,
            "is_active": user.is_active,
            "is_suspended": user.is_suspended,
            "suspended_until": user.suspended_until.isoformat() if user.suspended_until else None,
            "created_at": user.created_at.isoformat(),
        }
    else:
        raise HTTPException(status_code=400, detail="Invalid target type. Use POST, COMMENT, or USER")


@router.put("/reports/{report_id}/dismiss")
def dismiss_report(
    report_id: UUID,
    payload: ReportActionPayload,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Dismisses a report when no violation is found."""
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report item not found")
    if report.status != ReportStatusEnum.PENDING:
        raise HTTPException(status_code=400, detail=f"Cannot dismiss a report that is already {report.status.value}")

    report.status = ReportStatusEnum.DISMISSED
    
    audit_log_service.log_admin_event(
        db=db,
        admin_id=admin.id,
        action="REPORT_DISMISSED",
        violation_type="NONE", 
        target_type="Report",
        target_id=report_id,
        target_author_id=report.reporter_id,
        meta_data={
            "dismissal_reason": payload.reason,
            "original_target_type": report.target_type,
            "original_target_id": str(report.target_id)
        }
    )
    db.commit()
    return {"message": "Report has been successfully dismissed."}

@router.put("/reports/{report_id}/resolve")
def resolve_report_manually(
    report_id: UUID,
    payload: ReportActionPayload,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Mark a report as RESOLVED directly without deleting targeted assets."""
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report item not found")
    if report.status != ReportStatusEnum.PENDING:
        raise HTTPException(status_code=400, detail="Report item is already processed")

    report.status = ReportStatusEnum.RESOLVED

    audit_log_service.log_admin_event(
        db=db,
        admin_id=admin.id,
        action="REPORT_RESOLVED_MANUALLY",
        violation_type=report.violation_type.value, 
        target_type=report.target_type,
        target_id=report.target_id,
        target_author_id=report.reported_user_id,
        meta_data={"resolution_notes": payload.reason, "via_report_id": str(report_id)}
    )
    db.commit()
    return {"message": "Report status marked as resolved manually."}


@router.patch("/posts/{post_id}/soft-delete")
async def soft_delete_post(
    post_id: UUID,
    reason: str, 
    violation_type: ViolationTypeEnum = ViolationTypeEnum.OTHER,
    report_id: UUID | None = None,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    try:
        post = db.query(Post).filter(Post.id == post_id).first()
        if not post:
            raise HTTPException(404, "Post not found")
        
        author_id = post.author_id
        post_title = post.title
        saved_violation_tag = reason if violation_type == ViolationTypeEnum.OTHER else violation_type.value

        if report_id:
            report = db.query(Report).filter(Report.id == report_id).first()
            if report and report.status == ReportStatusEnum.PENDING:
                report.status = ReportStatusEnum.RESOLVED

        await cms_service.soft_delete_post(db, post_id, admin)

        audit_log_service.log_admin_event(
            db=db,
            admin_id=admin.id,
            action="POST_SOFT_DELETED",
            violation_type=saved_violation_tag, 
            target_type="Post",
            target_id=post_id,
            target_author_id=author_id,
            meta_data={"post_title": post_title, "reason_text": reason, "mode": "soft_delete", "linked_report_id": str(report_id) if report_id else None}
        )
        return {"message": "Post soft deleted. Author has been notified via alert dashboard."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/posts/{post_id}/hard-delete")
def hard_delete_post(
    post_id: UUID,
    reason: str, 
    violation_type: ViolationTypeEnum = ViolationTypeEnum.OTHER,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")

    author_id = post.author_id
    post_title = post.title
    saved_violation_tag = reason if violation_type == ViolationTypeEnum.OTHER else violation_type.value

    db.delete(post)
    db.commit()

    audit_log_service.log_admin_event(
        db=db,
        admin_id=admin.id,
        action="POST_HARD_DELETED",
        violation_type=saved_violation_tag, 
        target_type="Post",
        target_id=post_id,
        target_author_id=author_id,
        meta_data={"post_title": post_title, "reason_text": reason, "mode": "hard_delete"}
    )
    return {"message": "Post permanently deleted"}

@router.delete("/comments/{comment_id}")
async def delete_comment(
    comment_id: UUID,
    reason: str, 
    violation_type: ViolationTypeEnum = ViolationTypeEnum.OTHER,
    report_id: UUID | None = None,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    try:
        comment = db.query(Comment).filter(Comment.id == comment_id).first()
        if not comment:
            raise HTTPException(status_code=404, detail="Comment not found")
        
        comment_author_id = comment.user_id
        comment_body = comment.content
        saved_violation_tag = reason if violation_type == ViolationTypeEnum.OTHER else violation_type.value

        if report_id:
            report = db.query(Report).filter(Report.id == report_id).first()
            if report and report.status == ReportStatusEnum.PENDING:
                report.status = ReportStatusEnum.RESOLVED

        await interaction_service.remove_comment(db, comment_id, admin)

        audit_log_service.log_admin_event(
            db=db,
            admin_id=admin.id,
            action="COMMENT_DELETED",
            violation_type=saved_violation_tag, 
            target_type="Comment",
            target_id=comment_id,
            target_author_id=comment_author_id,
            meta_data={"comment_snippet": comment_body[:100], "reason_text": reason, "linked_report_id": str(report_id) if report_id else None}
        )
        return {"message": "Comment deleted successfully. Compliance alert dispatched to author."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/users/{user_id}/suspend", status_code=status.HTTP_200_OK)
async def suspend_user(
    user_id: UUID,
    reason: str, 
    background_tasks:BackgroundTasks,
    violation_type: ViolationTypeEnum = ViolationTypeEnum.OTHER,
    hours: int = 24,
    db: Session = Depends(get_db),
    admin = Depends(admin_only),
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        result = await auth_service.suspend_user_account(
            db=db, 
            target_user_id=user_id, 
            reason=reason, 
            hours=hours, 
            bg_tasks=background_tasks
        )
        saved_violation_tag = reason if violation_type == ViolationTypeEnum.OTHER else violation_type.value

        audit_log_service.log_admin_event(
            db=db,
            admin_id=admin.id,
            action="USER_SUSPENDED",
            violation_type=saved_violation_tag,
            target_type="User",
            target_id=user_id,
            target_author_id=user_id,
            meta_data={"text_reason": reason, "suspended_duration_hours": hours}
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/users/{user_id}/unsuspend", status_code=status.HTTP_200_OK)
async def unsuspend_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin = Depends(admin_only),
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        result = await auth_service.manually_unsuspend_user(
            db=db, 
            target_user_id=user_id
        )

        audit_log_service.log_admin_event(
            db=db,
            admin_id=admin.id,
            action="USER_UNSUSPENDED",
            violation_type="ADMIN_REINSTATEMENT",
            target_type="User",
            target_id=user_id,
            target_author_id=user_id,
            meta_data={"note": "Account suspension manually revoked by administrator."}
        )
        
        return result
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/users/{user_id}")
def delete_user(
    user_id: UUID,
    reason: str,
    violation_type: ViolationTypeEnum = ViolationTypeEnum.OTHER,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    
    user_email = user.email
    saved_violation_tag = reason if violation_type == ViolationTypeEnum.OTHER else violation_type.value
    
    audit_log_service.log_admin_event(
        db=db,
        admin_id=admin.id,
        action="USER_HARD_DELETED",
        violation_type=saved_violation_tag,
        target_type="User",
        target_id=user_id,
        target_author_id=None,
        meta_data={"deleted_user_email": user_email, "reason_text": reason}
    )

    # Permanently deletes of likes made by this user
    db.query(PostLike).filter(PostLike.user_id == user_id).delete(
        synchronize_session=False
    )
    # Permanently deletes all comments written by this user across the entire platform
    db.query(Comment).filter(Comment.user_id == user_id).delete(
        synchronize_session=False
    )

    # PURGE INTERACTIONS LEFT BY *OTHERS* ON THIS USER'S POSTS
    user_post_ids = db.query(Post.id).filter(Post.author_id == user_id).subquery()
    # Wipes out comment/like records targeting this user's posts to prevent constraint crashes
    db.query(PostLike).filter(PostLike.post_id.in_(user_post_ids)).delete(synchronize_session=False)
    db.query(Comment).filter(Comment.post_id.in_(user_post_ids)).delete(synchronize_session=False)

    db.delete(user)
    db.flush() 

    # Clean up the unused ghost tags safely
    db.query(Tag).filter(
        ~Tag.id.in_(db.query(post_tags.c.tag_id))
    ).delete(synchronize_session=False)

    db.commit()
    
    return {"message": "User and all related contents deleted successfully"}


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Fetch aggregated dashboard statistics."""
    total_users = db.query(User).count()
    total_authors = db.query(User).filter(User.role == UserRole.AUTHOR).count()
    total_posts = db.query(Post).count()
    active_posts = db.query(Post).filter(Post.is_deleted == False).count()
    pending_reports = db.query(Report).filter(Report.status == ReportStatusEnum.PENDING).count()
    total_audit_logs = db.query(AdminAuditLog).count()

    return {
        "totalUsers": total_users,
        "totalAuthors": total_authors,
        "totalPosts": total_posts,
        "activePosts": active_posts,
        "pendingReports": pending_reports,
        "totalAuditLogs": total_audit_logs,
    }


@router.patch("/posts/{post_id}/restore")
async def restore_post(
    post_id: UUID,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)
):
    """Restore a soft-deleted post."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    if not post.is_deleted:
        raise HTTPException(status_code=400, detail="Post is not deleted")
    
    post.is_deleted = False
    db.commit()
    
    audit_log_service.log_admin_event(
        db=db,
        admin_id=admin.id,
        action="POST_RESTORED",
        violation_type="NONE",
        target_type="Post",
        target_id=post_id,
        target_author_id=post.author_id,
        meta_data={"post_title": post.title}
    )
    
    return {"message": "Post restored successfully"}

