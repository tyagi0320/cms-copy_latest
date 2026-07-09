from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.debs import get_db
from app.dependencies.auth import get_current_user, admin_only
from app.schemas.cms import CategoryRead, TagRead  
from pydantic import BaseModel, Field
from fastapi.security import HTTPBearer

router = APIRouter(prefix="/taxonomy", tags=["Taxonomy"], dependencies=[Depends(HTTPBearer())])

# INTERNAL INLINE SCHEMAS FOR CREATION PAYLOADS
class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)

class TagCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)


# Category Endpoints (Admin Controlled)

@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)  # Only Admins can create categories
):
    from app.models.cms import Category
    try:
        # Normalize category names to title case to keep UI uniform
        normalized_name = data.name.strip().title()
        
        # Check for duplicates before executing transaction
        existing = db.query(Category).filter(Category.name == normalized_name).first()
        if existing:
            raise Exception("Category name already exists")

        category = Category(name=normalized_name)
        db.add(category)
        db.commit()
        db.refresh(category)
        
        return {
            "success": True,
            "data": CategoryRead.model_validate(category),
            "message": "Category created successfully by admin"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"success": False, "error": {"code": "CATEGORY_CREATION_FAILED", "message": str(e)}}
        )


@router.get("/categories")
async def list_categories(db: Session = Depends(get_db)):
    from app.models.cms import Category
    # Publicly readable by any authenticated user/admin
    categories = db.query(Category).order_by(Category.name.asc()).all()
    return {
        "success": True,
        "data": [CategoryRead.model_validate(c) for c in categories],
        "message": "Categories fetched successfully"
    }


@router.delete("/categories/{category_id}")
async def delete_category(
    category_id: UUID,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)  # Only Admins can remove categories
):
    from app.models.cms import Category
    category = db.query(Category).filter(Category.id == category_id).first()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"success": False, "error": {"code": "CATEGORY_NOT_FOUND", "message": "Category not found"}}
        )

    db.delete(category)
    db.commit()

    return {
        "success": True,
        "data": {},
        "message": "Category deleted successfully by admin"
    }


# Tag Endpoints

@router.post("/tags", status_code=status.HTTP_201_CREATED)
async def create_tag(
    data: TagCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)  # Accessible by authors and admins
):
    from app.models.cms import Tag
    try:
        # Enforce exact normalization used by the dynamic post tag worker
        normalized_name = data.name.strip().lower().replace("#", "")
        
        existing = db.query(Tag).filter(Tag.name == normalized_name).first()
        if existing:
            raise Exception("Tag name already exists")

        tag = Tag(name=normalized_name)
        db.add(tag)
        db.commit()
        db.refresh(tag)
        
        return {
            "success": True,
            "data": TagRead.model_validate(tag),
            "message": "Tag created successfully"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"success": False, "error": {"code": "TAG_CREATION_FAILED", "message": str(e)}}
        )


@router.get("/tags")
async def list_tags(db: Session = Depends(get_db)):
    from app.models.cms import Tag
    tags = db.query(Tag).order_by(Tag.name.asc()).all()
    return {
        "success": True,
        "data": [TagRead.model_validate(t) for t in tags],
        "message": "Tags fetched successfully"
    }


@router.delete("/tags/{tag_id}")
async def delete_tag(
    tag_id: UUID,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)  # Tag deletion remains restricted to admins to clean up platforms safely.
):
    from app.models.cms import Tag
    tag = db.query(Tag).filter(Tag.id == tag_id).first()

    if not tag:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"success": False, "error": {"code": "TAG_NOT_FOUND", "message": "Tag not found"}}
        )

    db.delete(tag)
    db.commit()

    return {
        "success": True,
        "data": {},
        "message": "Tag deleted successfully!"
    }
