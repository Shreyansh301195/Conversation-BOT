"""
LLM Service — integrates with Ollama (local) and manages context/token budgets.
"""
import json
import logging
from typing import List, Dict, Tuple
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are BOT GPT, a helpful, accurate, and concise AI assistant. "
    "When the user provides document context, ground your answer strictly in that context. "
    "If you don't know something, say so clearly."
)


def estimate_tokens(text: str) -> int:
    """Rough estimate: 1 token ≈ 4 chars (works without tiktoken for Llama)."""
    return max(1, len(text) // 4)


def build_context(
    messages: List[Dict],
    summary: str | None,
    rag_context: str | None,
) -> Tuple[List[Dict], str]:
    """
    Constructs the messages list sent to Ollama within token budget.
    Returns (messages_for_llm, strategy_used).
    """
    budget = settings.MAX_CONTEXT_TOKENS
    ollama_messages: List[Dict] = []

    # System prompt
    system_text = SYSTEM_PROMPT
    if rag_context:
        system_text += f"\n\n--- Relevant Document Context ---\n{rag_context}\n---"
    ollama_messages.append({"role": "system", "content": system_text})
    budget -= estimate_tokens(system_text)

    # If we have a summary, prepend it as a pseudo-assistant note
    if summary:
        summary_msg = f"[Earlier conversation summary]: {summary}"
        budget -= estimate_tokens(summary_msg)
        ollama_messages.append({"role": "user", "content": summary_msg})
        ollama_messages.append({"role": "assistant", "content": "Understood, I'll keep that context in mind."})

    # Fit messages into remaining budget (sliding window — newest first, then reverse)
    history = []
    strategy = "full"
    for msg in reversed(messages):
        tokens = estimate_tokens(msg["content"])
        if budget - tokens < 200:  # keep 200 for response
            strategy = "sliding_window" if not summary else "summarized"
            break
        budget -= tokens
        history.append({"role": msg["role"], "content": msg["content"]})

    ollama_messages.extend(reversed(history))
    return ollama_messages, strategy


async def call_ollama(messages: List[Dict]) -> Tuple[str, int]:
    """Call Ollama /api/chat and return (reply_text, tokens_used)."""
    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
    }
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{settings.OLLAMA_BASE_URL}/api/chat",
            json=payload,
        )
        response.raise_for_status()
        data = response.json()

    reply = data["message"]["content"]
    tokens_used = data.get("eval_count", estimate_tokens(reply))
    return reply, tokens_used


async def generate_summary(messages: List[Dict]) -> str:
    """Ask the LLM to produce a concise summary of the conversation so far."""
    history_text = "\n".join(f"{m['role'].upper()}: {m['content']}" for m in messages)
    summarize_messages = [
        {"role": "system", "content": "You are a helpful summarizer."},
        {
            "role": "user",
            "content": (
                f"Summarize the following conversation in 3-5 sentences, "
                f"capturing key facts and user intent:\n\n{history_text}"
            ),
        },
    ]
    summary, _ = await call_ollama(summarize_messages)
    return summary
