from app.services.rag.extractor import extract_text_from_blocks
from app.services.rag.chunker import chunk_text
from app.services.rag.vectorstore import VectorStore
from groq import Groq  #type:ignore
import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def summarize_text(content) -> str:
    """
    Summarize the content using Groq's LLaMA model.
    
    Args:
        content: The post content (can be dict, list, or string)
    
    Returns:
        str: A concise summary of the content
    
    Raises:
        ValueError: If content is empty or cannot be extracted
        RuntimeError: If summarization fails
    """
    try:
        text = extract_text_from_blocks(content)
        
        if not text or not text.strip():
            raise ValueError("No text content found to summarize")
        
        if len(text.strip()) < 50:
            return text.strip()
        
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system", 
                    "content": "You are an expert content summarizer. Create concise, informative summaries that capture the key points. Use clear, professional language."
                },
                {
                    "role": "user", 
                    "content": f"Provide a concise summary (2-4 sentences) of the following content, highlighting the main topics and key takeaways:\n\n{text}"
                }
            ],
            temperature=0.3,
            max_tokens=200
        )

        summary = response.choices[0].message.content.strip()
        
        if not summary:
            raise RuntimeError("Empty summary received from model")
            
        return summary
        
    except ValueError as e:
        logger.warning(f"Summarization validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Summarization failed: {e}")
        raise RuntimeError(f"Failed to summarize content: {str(e)}")

def ask_question(content, question: str) -> str:
    """
    Answer a question based on the content using RAG with vector search.
    
    Args:
        content: The post content to search through
        question: The user's question
    
    Returns:
        str: The answer based on the content
    
    Raises:
        ValueError: If inputs are invalid
        RuntimeError: If question answering fails
    """
    try:
        if not question or not question.strip():
            raise ValueError("Question cannot be empty")
        
        text = extract_text_from_blocks(content)
        
        if not text or not text.strip():
            raise ValueError("No content found to search")
        
        chunks = chunk_text(text, max_len=400)
        
        if not chunks:
            raise ValueError("Content could not be chunked for analysis")

        store = VectorStore()
        store.build_index(chunks)

        results = store.search(question, k=5, return_scores=True)

        RELEVANCE_THRESHOLD = 2.0

        filtered_chunks = []

        for chunk, score in results:
            if score < RELEVANCE_THRESHOLD:
                filtered_chunks.append(chunk)

        if not filtered_chunks:
            return "I couldn't find relevant information in this post to answer your question. Please try asking about topics mentioned in the content."

        context = "\n\n".join(filtered_chunks[:3])

        prompt = f"""You are a helpful assistant answering questions about a specific piece of content. Use ONLY the context provided below to answer the question.

IMPORTANT RULES:
1. Answer based strictly on the provided context
2. If the answer is not in the context, politely say so
3. Be concise but comprehensive
4. Use a professional, friendly tone

CONTEXT:
{context}

QUESTION: {question}

ANSWER:"""

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system", 
                    "content": "You are a knowledgeable assistant that provides accurate answers based strictly on the given context. Always be helpful and clear."
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=500
        )

        answer = response.choices[0].message.content.strip()
        
        if not answer:
            raise RuntimeError("Empty answer received from model")
            
        return answer
        
    except ValueError as e:
        logger.warning(f"Question answering validation error: {e}")
        raise
    except Exception as e:
        logger.error(f"Question answering failed: {e}")
        raise RuntimeError(f"Failed to answer question: {str(e)}")
