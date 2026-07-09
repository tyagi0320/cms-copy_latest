from app.services.rag.rag_engine import summarize_text, ask_question
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from pydantic import BaseModel, Field, field_validator
from app.db.debs import get_db
from app.dependencies.auth import get_current_user
from fastapi.security import HTTPBearer
from app.models.cms import Post
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/rag", tags=["RAG"], dependencies=[Depends(HTTPBearer())])


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=500, description="The question to ask about the post")
    
    @field_validator('question')
    @classmethod
    def question_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError('Question cannot be empty')
        return v.strip()


class SummarizeResponse(BaseModel):
    success: bool
    summary: str


class AskResponse(BaseModel):
    success: bool
    answer: str


@router.post("/{post_id}/summarize", response_model=SummarizeResponse)
async def summarize_post(
    post_id: UUID,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    """
    Summarize a published post's content using AI.
    
    Requires authentication. Users can summarize any published post.
    """
    try:
        post = db.query(Post).filter(Post.id == post_id).first()

        if not post:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Post not found"
            )

        if post.status != "published":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only published posts can be summarized"
            )
        
        if not post.content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot summarize empty post content"
            )

        summary = summarize_text(post.content)
        
        logger.info(f"Successfully summarized post {post_id} for user {user.id}")

        return {
            "success": True,
            "summary": summary
        }
        
    except ValueError as e:
        logger.warning(f"Summarization validation error for post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except RuntimeError as e:
        logger.error(f"Summarization runtime error for post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate summary. Please try again later."
        )
    except Exception as e:
        logger.error(f"Unexpected error summarizing post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred. Please try again later."
        )


@router.post("/{post_id}/ask", response_model=AskResponse)
async def ask_post(
    post_id: UUID,
    payload: QuestionRequest,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    """
    Ask a question about a published post's content using RAG.
    
    Requires authentication. Users can ask questions about any published post.
    """
    try:
        post = db.query(Post).filter(Post.id == post_id).first()

        if not post:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Post not found"
            )

        if post.status != "published":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only published posts can be queried"
            )

        if not post.content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot answer questions about empty post content"
            )

        answer = ask_question(post.content, payload.question)
        
        logger.info(f"Successfully answered question for post {post_id} by user {user.id}")

        return {
            "success": True,
            "answer": answer
        }
        
    except ValueError as e:
        logger.warning(f"Question answering validation error for post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except RuntimeError as e:
        logger.error(f"Question answering runtime error for post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to answer question. Please try again later."
        )
    except Exception as e:
        logger.error(f"Unexpected error answering question for post {post_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred. Please try again later."
        )