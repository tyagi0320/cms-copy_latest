from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.debs import get_db
from app.dependencies.auth import get_current_user, admin_only
from app.schemas.cms import TemplateCreate,TemplateRead
from app.services.validators.template_validator import validate_template_schema
from pydantic import BaseModel, Field
from fastapi.security import HTTPBearer

# Global HTTPBearer forces authentication on every single route in this router
router = APIRouter(prefix="/templates", tags=["Templates"], dependencies=[Depends(HTTPBearer())])

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_template(
    data: TemplateCreate,
    db: Session = Depends(get_db),
    admin = Depends(admin_only)  # Only admins can access
):
    from app.models.cms import Template
    try:
        validate_template_schema(data.schema_definition)

        # Check for duplicates before executing transaction
        existing = db.query(Template).filter(Template.name == data.name.strip()).first()
        if existing:
            raise Exception("Template name already exists")

        template = Template(
            name=data.name.strip(),
            schema=data.schema_definition
        )

        db.add(template)
        db.commit()
        db.refresh(template)

        return {
            "success": True,
            "data": TemplateRead.model_validate(template),
            "message": "Template created successfully by admin"
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"success": False, "error": {"code": "TEMPLATE_CREATION_FAILED", "message": str(e)}}
        )
    

@router.get("/")
async def list_templates(
    db: Session = Depends(get_db),
    user = Depends(get_current_user)  # Any current user can access
):
    from app.models.cms import Template
    templates = db.query(Template).all()
    return {
        "success": True,
        "data": [TemplateRead.model_validate(t) for t in templates],
        "message": "Templates fetched successfully"
    }


@router.get("/{template_id}")
async def get_template(
    template_id: UUID, 
    db: Session = Depends(get_db),
    user = Depends(get_current_user)  # Any current user can access
):
    from app.models.cms import Template
    template = db.query(Template).filter(Template.id == template_id).first()

    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"success": False, "error": {"code": "TEMPLATE_NOT_FOUND", "message": "Template not found"}}
        )

    return {
        "success": True,
        "data": TemplateRead.model_validate(template),
        "message": "Template fetched successfully"
    }


@router.delete("/{template_id}")
async def delete_template(
    template_id: UUID, 
    db: Session = Depends(get_db),
    admin = Depends(admin_only)  # Kept restricted to admins for platform safety
):
    from app.models.cms import Template
    template = db.query(Template).filter(Template.id == template_id).first()

    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"success": False, "error": {"code": "TEMPLATE_NOT_FOUND", "message": "Template not found"}}
        )

    db.delete(template)
    db.commit()

    return {
        "success": True,
        "data": {},
        "message": "Template deleted successfully by admin"
    }
