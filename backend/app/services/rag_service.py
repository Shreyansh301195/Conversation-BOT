"""
RAG Service — document chunking, simple TF-IDF-style retrieval (no external vector DB).
For production: swap retrieve_chunks() with a real vector store (Chroma, Pinecone, etc.)
"""
import json
import math
import re
from typing import List, Tuple
from app.core.config import settings


def chunk_text(text: str) -> List[str]:
    """Split text into overlapping chunks."""
    words = text.split()
    chunks = []
    step = settings.CHUNK_SIZE - settings.CHUNK_OVERLAP
    for i in range(0, len(words), step):
        chunk = " ".join(words[i : i + settings.CHUNK_SIZE])
        chunks.append(chunk)
        if i + settings.CHUNK_SIZE >= len(words):
            break
    return chunks


def _tokenize(text: str) -> List[str]:
    return re.findall(r"\b\w+\b", text.lower())


def _tf(tokens: List[str]) -> dict:
    freq = {}
    for t in tokens:
        freq[t] = freq.get(t, 0) + 1
    total = len(tokens) or 1
    return {k: v / total for k, v in freq.items()}


def bm25_score(query_tokens: List[str], chunk: str, all_chunks: List[str]) -> float:
    """Simple BM25-inspired score (good enough for demo RAG)."""
    k1, b, avgdl = 1.5, 0.75, sum(len(c.split()) for c in all_chunks) / max(len(all_chunks), 1)
    doc_tokens = _tokenize(chunk)
    tf_map = _tf(doc_tokens)
    score = 0.0
    for q in query_tokens:
        n_q = sum(1 for c in all_chunks if q in c.lower())
        idf = math.log((len(all_chunks) - n_q + 0.5) / (n_q + 0.5) + 1)
        tf_val = tf_map.get(q, 0) * (k1 + 1)
        denom = tf_map.get(q, 0) + k1 * (1 - b + b * len(doc_tokens) / max(avgdl, 1))
        score += idf * (tf_val / denom)
    return score


def retrieve_chunks(query: str, chunks: List[str], top_k: int = None) -> List[str]:
    """Return the top-k most relevant chunks for the query."""
    top_k = top_k or settings.TOP_K_CHUNKS
    if not chunks:
        return []
    query_tokens = _tokenize(query)
    scored = [(bm25_score(query_tokens, c, chunks), c) for c in chunks]
    scored.sort(key=lambda x: x[0], reverse=True)
    return [c for _, c in scored[:top_k]]


def build_rag_context(retrieved: List[str]) -> str:
    """Format retrieved chunks into a context block for the prompt."""
    if not retrieved:
        return ""
    return "\n\n".join(f"[Chunk {i+1}]:\n{chunk}" for i, chunk in enumerate(retrieved))
