from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import create_tables
from app.api import conversations, health

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Production-grade Conversational AI Backend with RAG and Ollama integration",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    create_tables()
    seed_demo_user()


def seed_demo_user():
    """Auto-create the demo user so FK constraints don't fail."""
    from app.db.database import SessionLocal
    from app.models.user import User
    db = SessionLocal()
    try:
        exists = db.query(User).filter(User.id == "demo-user-001").first()
        if not exists:
            db.add(User(
                id="demo-user-001",
                username="demo",
                email="demo@botgpt.ai",
                hashed_password="demo",
            ))
            db.commit()
    finally:
        db.close()


app.include_router(health.router)
app.include_router(conversations.router, prefix="/api/v1")
