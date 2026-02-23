"""
Conversations Router — full CRUD + chat endpoint.
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.document import Document, DocumentChunk
from app.schemas.schemas import (
    ConversationCreate, ConversationOut, ConversationDetail,
    ConversationListResponse, ChatRequest, ChatResponse, DocumentOut,
)
from app.services.conversation_service import process_chat
from app.services.rag_service import chunk_text

router = APIRouter(prefix="/conversations", tags=["conversations"])

# Fake current user until auth is wired; replace with real JWT dependency
DEMO_USER_ID = "demo-user-001"


# ── Create conversation + first message ───────────────────────────────────────
@router.post("", response_model=ChatResponse, status_code=status.HTTP_201_CREATED)
async def create_conversation(payload: ConversationCreate, db: Session = Depends(get_db)):
    conv = Conversation(
        user_id=DEMO_USER_ID,
        mode=payload.mode,
        title=payload.title,
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)

    result = await process_chat(db, conv, payload.first_message)
    return result


# ── List conversations (paginated) ───────────────────────────────────────────
@router.get("", response_model=ConversationListResponse)
def list_conversations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Conversation).filter(
        Conversation.user_id == DEMO_USER_ID,
        Conversation.is_active == True,
    ).order_by(Conversation.updated_at.desc())

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return ConversationListResponse(
        conversations=items,
        total=total,
        page=page,
        page_size=page_size,
    )


# ── Get conversation detail ───────────────────────────────────────────────────
@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation(conversation_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == DEMO_USER_ID,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


# ── Send message to existing conversation ────────────────────────────────────
@router.post("/{conversation_id}/messages", response_model=ChatResponse)
async def send_message(
    conversation_id: str,
    payload: ChatRequest,
    db: Session = Depends(get_db),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == DEMO_USER_ID,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    result = await process_chat(db, conv, payload.message)
    return result


# ── Delete conversation ───────────────────────────────────────────────────────
@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == DEMO_USER_ID,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()


# ── Upload document for RAG grounding ────────────────────────────────────────
@router.post("/{conversation_id}/documents", response_model=DocumentOut, status_code=201)
async def upload_document(
    conversation_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == DEMO_USER_ID,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    raw_bytes = await file.read()
    raw_text = raw_bytes.decode("utf-8", errors="ignore")

    doc = Document(
        conversation_id=conversation_id,
        filename=file.filename,
        content_type=file.content_type,
        raw_text=raw_text,
    )
    db.add(doc)
    db.flush()  # get doc.id

    # Chunk and store
    chunks = chunk_text(raw_text)
    for i, chunk in enumerate(chunks):
        db.add(DocumentChunk(
            document_id=doc.id,
            chunk_index=i,
            content=chunk,
        ))

    # Switch conversation to grounded mode
    conv.mode = "grounded"
    db.commit()
    db.refresh(doc)
    return doc


# ── List documents for a conversation ────────────────────────────────────────
@router.get("/{conversation_id}/documents", response_model=List[DocumentOut])
def list_documents(conversation_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(
        Conversation.id == conversation_id,
        Conversation.user_id == DEMO_USER_ID,
    ).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv.documents
