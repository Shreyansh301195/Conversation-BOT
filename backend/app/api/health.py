from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check():
    return {"status": "ok", "service": "BOT GPT API"}


@router.get("/")
def root():
    return {"message": "Welcome to BOT GPT API", "docs": "/docs"}
