from fastapi import APIRouter
from app.api.v1.endpoints import auth,posts,templates,taxonomy,interaction,media,admin,notification,report,rag

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(posts.router)
api_router.include_router(templates.router)
api_router.include_router(taxonomy.router)
api_router.include_router(interaction.router)
api_router.include_router(media.router)
api_router.include_router(admin.router)
api_router.include_router(notification.router)
api_router.include_router(report.router)
api_router.include_router(rag.router)

