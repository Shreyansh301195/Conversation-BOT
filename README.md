# 🤖 BOT GPT — Conversational AI Backend

A production-grade, local-first conversational AI platform powered by **FastAPI**, **SQLite/SQLAlchemy**, **Ollama (Llama 3)**, and a **BM25 RAG** pipeline.

---

## 📐 Architecture

```
React SPA ──► FastAPI (REST API) ──► Service Layer ──► SQLite/PostgreSQL
                                           │
                                    ┌──────┴──────┐
                              LLM Service       RAG Service
                              (Ollama)          (BM25)
```

**Modes:**
- **Open Chat** — General conversation; sliding window context
- **Grounded (RAG)** — Upload a doc → BM25 retrieval → LLM answers from chunks

---

## 🚀 Quick Start

### 1. Install Ollama & Pull Llama 3
```bash
# Install Ollama: https://ollama.com
ollama pull llama3
ollama serve   # Runs on http://localhost:11434
```

### 2. Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend
```bash
# Just open in browser - no build needed
open frontend/index.html
# Or serve it:
cd frontend && python -m http.server 3000
```

### 4. Docker
```bash
docker build -t botgpt-backend ./backend
docker run -p 8000:8000 botgpt-backend
```

### 5. Docker Compose (Full Stack)
```bash
docker-compose up
```

---

## 🧪 Tests
```bash
cd backend
pytest tests/ -v
```

---

## 📡 API Reference

| Method   | Endpoint                               | Description                          |
|----------|----------------------------------------|--------------------------------------|
| POST     | `/api/v1/conversations`               | Create conversation + first message  |
| GET      | `/api/v1/conversations`               | List conversations (paginated)       |
| GET      | `/api/v1/conversations/{id}`          | Get full history                     |
| POST     | `/api/v1/conversations/{id}/messages` | Send message → get reply             |
| DELETE   | `/api/v1/conversations/{id}`          | Delete conversation                  |
| POST     | `/api/v1/conversations/{id}/documents`| Upload doc for RAG                   |
| GET      | `/health`                             | Health check                         |

### Example: Start Conversation
```bash
curl -X POST http://localhost:8000/api/v1/conversations \
  -H "Content-Type: application/json" \
  -d '{"first_message": "What is RAG?", "mode": "open"}'
```

### Example: Upload Document for RAG
```bash
curl -X POST http://localhost:8000/api/v1/conversations/{id}/documents \
  -F "file=@your_document.txt"
```

---

## 🧠 Context Management Strategy

1. **Full history** when within token budget (< 4096 tokens)
2. **Sliding window** — drop oldest messages when budget fills
3. **Summarization** — LLM summarizes history > 3000 tokens; summary persisted to DB

---

## 📁 Project Structure

```
botgpt/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI routers
│   │   ├── core/         # Config/settings
│   │   ├── db/           # Database setup
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic
│   │   └── main.py       # App entrypoint
│   ├── tests/            # pytest unit tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   └── index.html        # Single-file React SPA
├── slides/
│   └── BOT_GPT_Architecture.pptx
├── .github/workflows/ci.yml
└── docker-compose.yml
```

---

## ⚙️ Configuration (`.env`)

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3
DATABASE_URL=sqlite:///./botgpt.db
MAX_CONTEXT_TOKENS=4096
SUMMARY_THRESHOLD_TOKENS=3000
CHUNK_SIZE=500
TOP_K_CHUNKS=3
```

---

## 🔮 Production Upgrades

| Current | Production Alternative |
|---------|----------------------|
| SQLite | PostgreSQL + connection pooling |
| BM25 retrieval | ChromaDB / Pinecone (semantic embeddings) |
| Sync RAG | Celery + Redis for async LLM queuing |
| Single FastAPI | Horizontal scaling behind load balancer |
| Local Ollama | vLLM / Groq API / OpenAI compatible |
