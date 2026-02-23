"""
Conversation Service — orchestrates chat flow, context management, and RAG.
"""
import logging
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.conversation import Conversation
from app.models.message import Message
from app.models.document import DocumentChunk
from app.services.llm_service import (
    build_context, call_ollama, generate_summary, estimate_tokens
)
from app.services.rag_service import retrieve_chunks, build_rag_context
from app.core.config import settings

logger = logging.getLogger(__name__)


def get_conversation_messages(db: Session, conversation_id: str) -> List[dict]:
    messages = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at).all()
    return [{"role": m.role, "content": m.content} for m in messages]


def get_rag_context(db: Session, conversation_id: str, query: str) -> str:
    chunks = db.query(DocumentChunk).join(
        DocumentChunk.document
    ).filter_by(conversation_id=conversation_id).all()
    if not chunks:
        return ""
    chunk_texts = [c.content for c in chunks]
    relevant = retrieve_chunks(query, chunk_texts)
    return build_rag_context(relevant)


async def maybe_summarize(db: Session, conversation: Conversation, messages: List[dict]) -> None:
    """If token usage is high, summarize older messages and truncate DB."""
    total_tokens = sum(estimate_tokens(m["content"]) for m in messages)
    if total_tokens < settings.SUMMARY_THRESHOLD_TOKENS:
        return

    logger.info(f"Summarizing conversation {conversation.id} (tokens: {total_tokens})")
    # Keep last N messages fresh; summarize the rest
    keep = settings.SLIDING_WINDOW_MESSAGES // 2
    to_summarize = messages[:-keep] if len(messages) > keep else messages
    summary = await generate_summary(to_summarize)

    # Update summary in DB
    conversation.summary = summary
    db.commit()


async def process_chat(
    db: Session,
    conversation: Conversation,
    user_message: str,
) -> dict:
    # 1. Persist user message
    user_msg = Message(
        conversation_id=conversation.id,
        role="user",
        content=user_message,
        token_count=estimate_tokens(user_message),
    )
    db.add(user_msg)
    db.commit()

    # 2. Retrieve history
    history = get_conversation_messages(db, conversation.id)

    # 3. RAG retrieval (only for grounded mode)
    rag_ctx = ""
    if conversation.mode == "grounded":
        rag_ctx = get_rag_context(db, conversation.id, user_message)

    # 4. Context management / summarization
    await maybe_summarize(db, conversation, history)

    # 5. Build prompt
    llm_messages, strategy = build_context(
        messages=history,
        summary=conversation.summary,
        rag_context=rag_ctx,
    )

    # 6. Call LLM
    reply, tokens_used = await call_ollama(llm_messages)

    # 7. Persist assistant message
    assistant_msg = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=reply,
        token_count=tokens_used,
        model_used=settings.OLLAMA_MODEL,
    )
    db.add(assistant_msg)

    # 8. Update conversation stats
    conversation.total_tokens_used += tokens_used
    if not conversation.title:
        # Auto-generate title from first message
        conversation.title = user_message[:60] + ("…" if len(user_message) > 60 else "")

    db.commit()
    db.refresh(assistant_msg)

    return {
        "message_id": assistant_msg.id,
        "conversation_id": conversation.id,
        "reply": reply,
        "tokens_used": tokens_used,
        "model": settings.OLLAMA_MODEL,
        "context_strategy": strategy,
    }
