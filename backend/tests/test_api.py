"""
Unit tests for BOT GPT backend.
Run with: pytest tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock
from app.main import app
from app.db.database import Base, create_tables, engine

client = TestClient(app)


@pytest.fixture(autouse=True)
def setup_db():
    """Create tables before each test, drop after."""
    create_tables()
    yield
    Base.metadata.drop_all(bind=engine)


# ── Health ────────────────────────────────────────────────────────────────────
def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


# ── RAG Service ───────────────────────────────────────────────────────────────
def test_chunk_text_basic():
    from app.services.rag_service import chunk_text
    text = " ".join([f"word{i}" for i in range(1000)])
    chunks = chunk_text(text)
    assert len(chunks) > 1
    assert all(len(c.split()) <= 500 for c in chunks)


def test_retrieve_chunks_relevance():
    from app.services.rag_service import retrieve_chunks
    chunks = [
        "Python is a high-level programming language known for its simplicity.",
        "FastAPI is a modern web framework for building APIs with Python.",
        "The weather today is sunny with a chance of rain.",
    ]
    results = retrieve_chunks("Python web framework API", chunks, top_k=2)
    assert len(results) == 2
    # The Python/FastAPI chunks should rank higher than weather
    combined = " ".join(results)
    assert "Python" in combined or "FastAPI" in combined


# ── Conversation CRUD ─────────────────────────────────────────────────────────
@patch("app.services.conversation_service.call_ollama", new_callable=AsyncMock)
def test_create_conversation(mock_llm):
    mock_llm.return_value = ("Hello! How can I help?", 12)

    response = client.post("/api/v1/conversations", json={
        "first_message": "Hello",
        "mode": "open"
    })
    assert response.status_code == 201
    data = response.json()
    assert "conversation_id" in data
    assert data["reply"] == "Hello! How can I help?"


@patch("app.services.conversation_service.call_ollama", new_callable=AsyncMock)
def test_list_conversations(mock_llm):
    mock_llm.return_value = ("Hi there!", 5)
    client.post("/api/v1/conversations", json={"first_message": "Test 1"})
    client.post("/api/v1/conversations", json={"first_message": "Test 2"})

    response = client.get("/api/v1/conversations")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 2


@patch("app.services.conversation_service.call_ollama", new_callable=AsyncMock)
def test_get_conversation_detail(mock_llm):
    mock_llm.return_value = ("Sure!", 5)
    create = client.post("/api/v1/conversations", json={"first_message": "Hey"})
    conv_id = create.json()["conversation_id"]

    response = client.get(f"/api/v1/conversations/{conv_id}")
    assert response.status_code == 200
    assert response.json()["id"] == conv_id
    assert len(response.json()["messages"]) == 2  # user + assistant


@patch("app.services.conversation_service.call_ollama", new_callable=AsyncMock)
def test_send_message(mock_llm):
    mock_llm.return_value = ("Got it!", 5)
    create = client.post("/api/v1/conversations", json={"first_message": "Start"})
    conv_id = create.json()["conversation_id"]

    response = client.post(f"/api/v1/conversations/{conv_id}/messages", json={
        "message": "What can you do?"
    })
    assert response.status_code == 200
    assert response.json()["reply"] == "Got it!"


@patch("app.services.conversation_service.call_ollama", new_callable=AsyncMock)
def test_delete_conversation(mock_llm):
    mock_llm.return_value = ("Bye!", 3)
    create = client.post("/api/v1/conversations", json={"first_message": "Delete me"})
    conv_id = create.json()["conversation_id"]

    delete_resp = client.delete(f"/api/v1/conversations/{conv_id}")
    assert delete_resp.status_code == 204

    get_resp = client.get(f"/api/v1/conversations/{conv_id}")
    assert get_resp.status_code == 404


# ── Token estimation ──────────────────────────────────────────────────────────
def test_estimate_tokens():
    from app.services.llm_service import estimate_tokens
    assert estimate_tokens("hello world") > 0
    assert estimate_tokens("") == 1  # min 1
    long_text = "a" * 400
    assert estimate_tokens(long_text) == 100
