const PptxGenJS = require("/home/claude/.npm-global/lib/node_modules/pptxgenjs");

const pres = new PptxGenJS();
pres.layout = "LAYOUT_16x9";
pres.author = "BOT GPT — AI Engineer Case Study";
pres.title = "BOT GPT Architecture Design";

// ── Color palette ─────────────────────────────────────────────────────────────
const C = {
  bg_dark:    "0D1117",
  bg_card:    "161B27",
  bg_card2:   "1E2A3A",
  purple:     "6366F1",
  purple_l:   "818CF8",
  teal:       "14B8A6",
  teal_l:     "5EEAD4",
  pink:       "EC4899",
  white:      "F1F5F9",
  gray:       "94A3B8",
  gray_d:     "475569",
  red:        "EF4444",
  amber:      "F59E0B",
  green:      "10B981",
};

const makeShadow = () => ({ type: "outer", blur: 8, offset: 2, angle: 135, color: "000000", opacity: 0.3 });

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 1 — Title
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  // Purple vertical accent bar
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.08, h: 5.625, fill: { color: C.purple } });

  // Decorative circles
  s.addShape(pres.shapes.OVAL, { x: 7.5, y: -0.5, w: 3.5, h: 3.5, fill: { color: C.purple, transparency: 85 }, line: { color: C.purple, width: 1 } });
  s.addShape(pres.shapes.OVAL, { x: 8.5, y: 2.5, w: 2, h: 2, fill: { color: C.teal, transparency: 85 }, line: { color: C.teal, width: 1 } });

  // Tagline
  s.addText("AI ENGINEER CASE STUDY", {
    x: 0.5, y: 0.55, w: 7, h: 0.35, fontSize: 11, color: C.purple_l, bold: true, charSpacing: 4, margin: 0,
  });

  // Main title
  s.addText([
    { text: "BOT ", options: { color: C.white, bold: true } },
    { text: "GPT", options: { color: C.purple_l, bold: true } },
  ], { x: 0.5, y: 1.0, w: 8, h: 1.4, fontSize: 72, fontFace: "Arial Black", margin: 0 });

  // Subtitle
  s.addText("Conversational AI Backend — Architecture, RAG & Scale", {
    x: 0.5, y: 2.5, w: 7, h: 0.5, fontSize: 18, color: C.gray, italic: true,
  });

  // Divider
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 3.15, w: 4, h: 0.04, fill: { color: C.purple_l } });

  // Highlights row
  const pills = [
    { label: "FastAPI + SQLite", color: C.purple },
    { label: "Ollama / Llama 3", color: C.teal },
    { label: "BM25 RAG", color: C.pink },
    { label: "React Frontend", color: C.amber },
  ];
  pills.forEach((p, i) => {
    const x = 0.5 + i * 2.35;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.35, w: 2.1, h: 0.42, fill: { color: p.color, transparency: 75 }, rectRadius: 0.05 });
    s.addText(p.label, { x, y: 3.35, w: 2.1, h: 0.42, fontSize: 11, color: C.white, align: "center", valign: "middle", bold: true });
  });

  // Stack badges bottom
  s.addText("Python · FastAPI · SQLAlchemy · Ollama · React · Docker · GitHub Actions", {
    x: 0.5, y: 5.0, w: 9, h: 0.4, fontSize: 11, color: C.gray_d, align: "left",
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 2 — Architecture Overview
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("HIGH-LEVEL ARCHITECTURE", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.purple_l, bold: true, charSpacing: 2, valign: "middle" });

  // Four layer boxes
  const layers = [
    { label: "FRONTEND", sublabel: "React SPA\nVanilla HTML/CSS", color: C.amber, x: 0.3 },
    { label: "API LAYER", sublabel: "FastAPI + CORS\nREST endpoints", color: C.purple, x: 2.8 },
    { label: "SERVICE LAYER", sublabel: "Conversation svc\nLLM svc · RAG svc", color: C.teal, x: 5.3 },
    { label: "PERSISTENCE", sublabel: "SQLite / Postgres\nSQLAlchemy ORM", color: C.pink, x: 7.8 },
  ];

  layers.forEach(l => {
    s.addShape(pres.shapes.RECTANGLE, { x: l.x, y: 0.9, w: 2.25, h: 2.1, fill: { color: l.color, transparency: 80 }, line: { color: l.color, width: 1.5 }, shadow: makeShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: l.x, y: 0.9, w: 2.25, h: 0.45, fill: { color: l.color, transparency: 30 } });
    s.addText(l.label, { x: l.x, y: 0.9, w: 2.25, h: 0.45, fontSize: 10, color: C.white, bold: true, align: "center", valign: "middle", charSpacing: 1 });
    s.addText(l.sublabel, { x: l.x + 0.1, y: 1.4, w: 2.05, h: 1.5, fontSize: 11, color: C.white, align: "center", valign: "top" });
  });

  // Arrows between layers
  [0.3, 2.8, 5.3].forEach(x => {
    s.addShape(pres.shapes.RECTANGLE, { x: x + 2.25, y: 1.8, w: 0.55, h: 0.08, fill: { color: C.gray_d } });
    s.addText("→", { x: x + 2.3, y: 1.65, w: 0.45, h: 0.35, fontSize: 16, color: C.gray, align: "center" });
  });

  // Bottom row: integrations
  s.addShape(pres.shapes.RECTANGLE, { x: 0.3, y: 3.2, w: 9.4, h: 0.04, fill: { color: C.gray_d } });

  const integrations = [
    { icon: "🤖", label: "Ollama LLM", sub: "Llama 3 local", color: C.teal },
    { icon: "📄", label: "BM25 RAG", sub: "In-memory retrieval", color: C.purple },
    { icon: "🗄️", label: "SQLite / PG", sub: "Conversations + messages", color: C.pink },
    { icon: "🐳", label: "Docker", sub: "Containerized deploy", color: C.amber },
    { icon: "⚙️", label: "GitHub Actions", sub: "CI/CD pipeline", color: C.green },
  ];

  integrations.forEach((intg, i) => {
    const x = 0.3 + i * 1.9;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 3.4, w: 1.7, h: 1.85, fill: { color: C.bg_card2 }, line: { color: intg.color, width: 1 }, shadow: makeShadow() });
    s.addText(intg.icon, { x, y: 3.5, w: 1.7, h: 0.5, align: "center", fontSize: 22 });
    s.addText(intg.label, { x, y: 3.95, w: 1.7, h: 0.35, fontSize: 11, color: C.white, bold: true, align: "center" });
    s.addText(intg.sub, { x, y: 4.3, w: 1.7, h: 0.65, fontSize: 9.5, color: C.gray, align: "center" });
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 3 — Data Model / Schema
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("DATA MODEL & SCHEMA", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.teal_l, bold: true, charSpacing: 2, valign: "middle" });

  const entities = [
    {
      name: "👤 User", color: C.purple, x: 0.25, y: 0.85, fields: [
        "id: UUID (PK)", "username: String (unique)", "email: String (unique)", "hashed_password: String", "created_at: DateTime"
      ]
    },
    {
      name: "💬 Conversation", color: C.teal, x: 2.9, y: 0.85, fields: [
        "id: UUID (PK)", "user_id: FK → User", "title: String", "mode: open|grounded", "summary: Text (compressed ctx)", "total_tokens_used: Int"
      ]
    },
    {
      name: "📝 Message", color: C.pink, x: 5.55, y: 0.85, fields: [
        "id: UUID (PK)", "conversation_id: FK", "role: user|assistant", "content: Text", "token_count: Int", "model_used: String"
      ]
    },
    {
      name: "📄 Document + Chunks", color: C.amber, x: 8.1, y: 0.85, fields: [
        "id: UUID (PK)", "conversation_id: FK", "filename: String", "raw_text: Text", "— DocumentChunk —", "chunk_index: Int", "content: Text (BM25 indexed)"
      ]
    },
  ];

  entities.forEach(e => {
    s.addShape(pres.shapes.RECTANGLE, { x: e.x, y: e.y, w: 2.5, h: 3.9, fill: { color: C.bg_card2 }, line: { color: e.color, width: 1.5 }, shadow: makeShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: e.x, y: e.y, w: 2.5, h: 0.48, fill: { color: e.color, transparency: 20 } });
    s.addText(e.name, { x: e.x, y: e.y, w: 2.5, h: 0.48, fontSize: 11, color: C.white, bold: true, align: "center", valign: "middle" });

    e.fields.forEach((f, fi) => {
      const isDivider = f.startsWith("—");
      s.addText(f, {
        x: e.x + 0.12, y: e.y + 0.58 + fi * 0.46, w: 2.26, h: 0.4,
        fontSize: isDivider ? 9 : 10,
        color: isDivider ? e.color : C.gray,
        italic: isDivider,
        bold: f.includes("PK") || f.includes("FK"),
      });
    });
  });

  // Relation note
  s.addText("Relationships: User 1→N Conversations → 1→N Messages · Conversation 1→N Documents → 1→N Chunks", {
    x: 0.25, y: 5.1, w: 9.5, h: 0.35, fontSize: 11, color: C.gray_d, align: "center"
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 4 — REST API Design
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("REST API DESIGN", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.purple_l, bold: true, charSpacing: 2, valign: "middle" });

  const methodColors = { POST: "3B82F6", GET: "10B981", DELETE: "EF4444", PUT: "F59E0B" };

  const endpoints = [
    { method: "POST", path: "/api/v1/conversations", desc: "Create conversation + first message → returns reply + conv_id" },
    { method: "GET",  path: "/api/v1/conversations?page=1&page_size=20", desc: "List paginated conversations for current user" },
    { method: "GET",  path: "/api/v1/conversations/{id}", desc: "Full conversation detail with message history" },
    { method: "POST", path: "/api/v1/conversations/{id}/messages", desc: "Send new message → LLM call → returns assistant reply" },
    { method: "DELETE", path: "/api/v1/conversations/{id}", desc: "Hard delete conversation + all messages (cascade)" },
    { method: "POST", path: "/api/v1/conversations/{id}/documents", desc: "Upload document (TXT/MD) → chunk + index for RAG mode" },
    { method: "GET",  path: "/api/v1/conversations/{id}/documents", desc: "List documents attached to a conversation" },
    { method: "GET",  path: "/health", desc: "Health check for liveness/readiness probes" },
  ];

  endpoints.forEach((ep, i) => {
    const y = 0.85 + i * 0.57;
    const col = methodColors[ep.method] || C.gray_d;
    // method badge
    s.addShape(pres.shapes.RECTANGLE, { x: 0.3, y, w: 0.72, h: 0.38, fill: { color: col, transparency: 15 } });
    s.addText(ep.method, { x: 0.3, y, w: 0.72, h: 0.38, fontSize: 9.5, color: C.white, bold: true, align: "center", valign: "middle" });
    // path
    s.addText(ep.path, { x: 1.1, y: y + 0.01, w: 4.2, h: 0.36, fontSize: 10, color: C.teal_l, fontFace: "Consolas" });
    // desc
    s.addText(ep.desc, { x: 5.4, y: y + 0.01, w: 4.4, h: 0.36, fontSize: 10, color: C.gray });
  });

  // Bottom note
  s.addShape(pres.shapes.RECTANGLE, { x: 0.3, y: 5.2, w: 9.4, h: 0.27, fill: { color: C.bg_card2 } });
  s.addText("All endpoints return JSON · Errors: 400 Bad Request · 404 Not Found · 422 Validation · 503 LLM Unavailable · Pagination via ?page=&page_size=", {
    x: 0.35, y: 5.2, w: 9.3, h: 0.27, fontSize: 9.5, color: C.gray_d, valign: "middle"
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 5 — RAG Flow
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("RAG FLOW — GROUNDED CHAT", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.teal_l, bold: true, charSpacing: 2, valign: "middle" });

  // Left column: Upload flow
  s.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 0.85, w: 4.4, h: 0.38, fill: { color: C.teal, transparency: 20 } });
  s.addText("📤  DOCUMENT INGESTION (one-time)", { x: 0.25, y: 0.85, w: 4.4, h: 0.38, fontSize: 11, color: C.teal_l, bold: true, align: "center", valign: "middle" });

  const uploadSteps = [
    "1. User uploads .txt / .md / .pdf via POST /documents",
    "2. Raw text extracted from file bytes",
    "3. Text split into 500-word overlapping chunks (50-word overlap)",
    "4. Chunks stored in document_chunks table",
    "5. Conversation mode flipped to 'grounded'",
  ];
  uploadSteps.forEach((step, i) => {
    s.addText(step, { x: 0.35, y: 1.3 + i * 0.52, w: 4.2, h: 0.46, fontSize: 11, color: C.gray });
  });

  // Right column: Retrieval flow
  s.addShape(pres.shapes.RECTANGLE, { x: 5.3, y: 0.85, w: 4.4, h: 0.38, fill: { color: C.purple, transparency: 20 } });
  s.addText("🔍  RETRIEVAL AT QUERY TIME", { x: 5.3, y: 0.85, w: 4.4, h: 0.38, fontSize: 11, color: C.purple_l, bold: true, align: "center", valign: "middle" });

  const retrievalSteps = [
    "1. User sends message to /messages endpoint",
    "2. BM25 scores all chunks vs. user query",
    "3. Top-3 highest-scoring chunks selected",
    "4. Chunks injected into system prompt as context block",
    "5. LLM instructed to answer only from provided context",
  ];
  retrievalSteps.forEach((step, i) => {
    s.addText(step, { x: 5.4, y: 1.3 + i * 0.52, w: 4.2, h: 0.46, fontSize: 11, color: C.gray });
  });

  // Center divider
  s.addShape(pres.shapes.RECTANGLE, { x: 4.85, y: 0.85, w: 0.04, h: 3.5, fill: { color: C.gray_d } });

  // Bottom prompt example
  s.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 4.6, w: 9.5, h: 0.87, fill: { color: C.bg_card2 }, line: { color: C.purple, width: 1 } });
  s.addText("Prompt construction: [System prompt] + [RAG context block] + [Conversation history (sliding window)] + [User query]", {
    x: 0.35, y: 4.63, w: 9.3, h: 0.4, fontSize: 10.5, color: C.purple_l, bold: true,
  });
  s.addText("Production upgrade: Replace BM25 with ChromaDB / Pinecone for semantic (embedding-based) retrieval", {
    x: 0.35, y: 5.0, w: 9.3, h: 0.35, fontSize: 10, color: C.gray_d,
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 6 — LLM Context & Cost Management
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("LLM CONTEXT & COST MANAGEMENT", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.amber, bold: true, charSpacing: 2, valign: "middle" });

  const strategies = [
    { icon: "🪟", title: "Sliding Window", color: C.purple, desc: "Keep only the last N messages. When budget fills up, oldest messages drop out. Fast, stateless, always within token limit." },
    { icon: "📋", title: "Summarization", color: C.teal, desc: "When total tokens > 3000, LLM summarizes older history into 3-5 sentences. Summary prepended to all future requests." },
    { icon: "💾", title: "Caching", color: C.amber, desc: "System prompts and RAG chunks are reused across turns without re-computation. Saves LLM calls and latency." },
    { icon: "🎯", title: "Token Budget", color: C.pink, desc: "MAX_CONTEXT = 4096 tokens. Reserve 200 for response. Build messages greedily newest-first until budget is consumed." },
  ];

  strategies.forEach((st, i) => {
    const col = i % 2 === 0 ? 0.25 : 5.15;
    const row = i < 2 ? 0.85 : 3.05;
    s.addShape(pres.shapes.RECTANGLE, { x: col, y: row, w: 4.7, h: 1.95, fill: { color: C.bg_card2 }, line: { color: st.color, width: 1.5 }, shadow: makeShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x: col, y: row, w: 4.7, h: 0.5, fill: { color: st.color, transparency: 25 } });
    s.addText(`${st.icon}  ${st.title}`, { x: col + 0.1, y: row, w: 4.5, h: 0.5, fontSize: 12, color: C.white, bold: true, valign: "middle" });
    s.addText(st.desc, { x: col + 0.15, y: row + 0.55, w: 4.4, h: 1.35, fontSize: 11, color: C.gray, valign: "top" });
  });

  s.addText("Token cost equation: cost ∝ (system_prompt + rag_context + history_window + user_msg + response)", {
    x: 0.25, y: 5.15, w: 9.5, h: 0.35, fontSize: 10.5, color: C.amber, italic: true, align: "center"
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 7 — Error Handling & Scalability
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("ERROR HANDLING & SCALABILITY", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.pink, bold: true, charSpacing: 2, valign: "middle" });

  // Left: failure modes
  s.addText("⚠️  FAILURE MODES & MITIGATIONS", { x: 0.25, y: 0.85, w: 4.6, h: 0.38, fontSize: 11, color: C.red, bold: true });
  const failures = [
    ["LLM timeout", "httpx timeout=120s · 503 response · retry x2"],
    ["DB write fail", "SQLAlchemy rollback · 500 + structured log"],
    ["Token overflow", "Sliding window + summarize before limit hit"],
    ["Bad upload", "422 validation + content-type check"],
    ["Model offline", "Health check /health endpoint for probes"],
  ];
  failures.forEach(([f, m], i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 1.3 + i * 0.7, w: 4.6, h: 0.6, fill: { color: C.bg_card2 }, line: { color: C.red, width: 0.5 } });
    s.addText(f, { x: 0.35, y: 1.32 + i * 0.7, w: 1.5, h: 0.28, fontSize: 10, color: C.red, bold: true });
    s.addText(m, { x: 0.35, y: 1.58 + i * 0.7, w: 4.4, h: 0.28, fontSize: 9.5, color: C.gray });
  });

  // Right: scalability
  s.addText("🚀  SCALING TO 1M USERS", { x: 5.15, y: 0.85, w: 4.6, h: 0.38, fontSize: 11, color: C.green, bold: true });
  const scaling = [
    { layer: "API Layer", strategy: "Horizontal scale FastAPI behind Nginx/ELB, stateless containers" },
    { layer: "DB Layer", strategy: "PostgreSQL + read replicas; shard by user_id at scale" },
    { layer: "LLM Layer", strategy: "Async task queue (Celery/Redis) for LLM calls — decouples latency" },
    { layer: "RAG Layer", strategy: "Offload to vector DB (ChromaDB/Pinecone) with async embedding pipeline" },
    { layer: "Caching", strategy: "Redis for session cache, repeated RAG context, rate limiting" },
  ];
  scaling.forEach((sc, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: 5.15, y: 1.3 + i * 0.7, w: 4.6, h: 0.6, fill: { color: C.bg_card2 }, line: { color: C.green, width: 0.5 } });
    s.addText(sc.layer, { x: 5.25, y: 1.32 + i * 0.7, w: 1.5, h: 0.28, fontSize: 10, color: C.green, bold: true });
    s.addText(sc.strategy, { x: 5.25, y: 1.58 + i * 0.7, w: 4.4, h: 0.28, fontSize: 9.5, color: C.gray });
  });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 8 — Tech Stack & DevOps
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.7, fill: { color: C.bg_card } });
  s.addText("TECH STACK JUSTIFICATION & DEVOPS", { x: 0.4, y: 0, w: 9, h: 0.7, fontSize: 13, color: C.purple_l, bold: true, charSpacing: 2, valign: "middle" });

  const stack = [
    { name: "FastAPI", reason: "Async-native, Pydantic validation, auto Swagger/OpenAPI docs. Best Python framework for LLM backends.", color: C.purple },
    { name: "SQLAlchemy + SQLite", reason: "Lightweight local DB. Schema-first ORM. Drop-in swap for PostgreSQL in production.", color: C.teal },
    { name: "Ollama + Llama 3", reason: "Free, local, no API costs. OpenAI-compatible interface. Easy model swap. Privacy-first.", color: C.amber },
    { name: "BM25 RAG", reason: "Zero dependencies, interpretable, fast for <10k chunks. Swap for ChromaDB when embeddings needed.", color: C.pink },
    { name: "React SPA", reason: "Real-time chat UI with markdown rendering, RAG mode indicators, conversation management.", color: C.green },
  ];

  stack.forEach((item, i) => {
    const x = 0.25;
    const y = 0.85 + i * 0.88;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 9.5, h: 0.75, fill: { color: C.bg_card2 }, line: { color: item.color, width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.06, h: 0.75, fill: { color: item.color } });
    s.addText(item.name, { x: x + 0.15, y: y + 0.05, w: 2.2, h: 0.32, fontSize: 12, color: item.color, bold: true });
    s.addText(item.reason, { x: x + 0.15, y: y + 0.38, w: 9.2, h: 0.35, fontSize: 10.5, color: C.gray });
  });

  // DevOps badges
  const devops = ["🐳 Dockerfile", "⚙️ GitHub Actions CI", "🧪 pytest unit tests", "📏 ruff linter", "📖 README + Swagger"];
  s.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 5.2, w: 9.5, h: 0.3, fill: { color: C.bg_card } });
  s.addText(devops.join("   ·   "), { x: 0.3, y: 5.2, w: 9.4, h: 0.3, fontSize: 10, color: C.gray_d, align: "center", valign: "middle" });
}

// ════════════════════════════════════════════════════════════════════════════
// SLIDE 9 — Summary / Thank You
// ════════════════════════════════════════════════════════════════════════════
{
  const s = pres.addSlide();
  s.background = { color: C.bg_dark };

  // Purple sidebar accent
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.08, h: 5.625, fill: { color: C.purple } });
  // Decorative
  s.addShape(pres.shapes.OVAL, { x: 7.5, y: 2.5, w: 4, h: 4, fill: { color: C.teal, transparency: 90 }, line: { color: C.teal, width: 1 } });

  s.addText("WHAT WAS BUILT", { x: 0.5, y: 0.4, w: 6, h: 0.38, fontSize: 12, color: C.purple_l, bold: true, charSpacing: 3 });

  const delivered = [
    { icon: "✅", label: "Full REST API (CRUD + Chat) with FastAPI" },
    { icon: "✅", label: "SQLAlchemy data model: User, Conversation, Message, Document, Chunk" },
    { icon: "✅", label: "Ollama LLM integration with streaming token budget management" },
    { icon: "✅", label: "BM25 RAG pipeline: chunking, scoring, context injection" },
    { icon: "✅", label: "Sliding window + summarization for long conversations" },
    { icon: "✅", label: "React SPA frontend with real-time chat, RAG mode, delete, upload" },
    { icon: "✅", label: "Dockerfile + GitHub Actions CI/CD + pytest unit tests" },
    { icon: "✅", label: "Architecture designed to scale: swap SQLite→PG, BM25→Chroma, add Redis/queue" },
  ];

  delivered.forEach((d, i) => {
    s.addText(`${d.icon}  ${d.label}`, {
      x: 0.5, y: 0.9 + i * 0.54, w: 7.5, h: 0.46, fontSize: 12, color: i < 6 ? C.white : C.gray,
    });
  });

  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 5.05, w: 5, h: 0.04, fill: { color: C.purple_l } });
  s.addText("BOT GPT — Built for scale, designed to ship.", {
    x: 0.5, y: 5.15, w: 7, h: 0.35, fontSize: 13, color: C.purple_l, italic: true
  });
}

// ── Write file ────────────────────────────────────────────────────────────────
pres.writeFile({ fileName: "/home/claude/botgpt/slides/BOT_GPT_Architecture.pptx" })
  .then(() => console.log("✅ Slides generated: BOT_GPT_Architecture.pptx"))
  .catch(e => { console.error("Error:", e); process.exit(1); });
