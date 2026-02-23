from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "BOT GPT"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite:///./botgpt.db"

    # Ollama (local LLM)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3"

    # Token management
    MAX_CONTEXT_TOKENS: int = 4096
    SUMMARY_THRESHOLD_TOKENS: int = 3000
    SLIDING_WINDOW_MESSAGES: int = 20

    # RAG
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 50
    TOP_K_CHUNKS: int = 3

    class Config:
        env_file = ".env"


settings = Settings()
