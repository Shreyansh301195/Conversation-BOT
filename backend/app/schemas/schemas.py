from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── User ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Message ───────────────────────────────────────────────────────────────────
class MessageOut(BaseModel):
    id: str
    role: str
    content: str
    token_count: int
    model_used: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Conversation ──────────────────────────────────────────────────────────────
class ConversationCreate(BaseModel):
    first_message: str
    mode: str = "open"  # "open" | "grounded"
    title: Optional[str] = None


class ConversationOut(BaseModel):
    id: str
    title: Optional[str]
    mode: str
    total_tokens_used: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationDetail(ConversationOut):
    messages: List[MessageOut] = []


class ConversationListResponse(BaseModel):
    conversations: List[ConversationOut]
    total: int
    page: int
    page_size: int


# ── Chat ──────────────────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    message_id: str
    conversation_id: str
    reply: str
    tokens_used: int
    model: str
    context_strategy: str  # "full" | "sliding_window" | "summarized"


# ── Document ──────────────────────────────────────────────────────────────────
class DocumentOut(BaseModel):
    id: str
    filename: str
    created_at: datetime

    class Config:
        from_attributes = True
