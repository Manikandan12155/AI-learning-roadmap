# AI Learning Notes - 17: LLMOps, Realtime AI & System Design

Model build panratha vida, atha **production-la fast, cheap & reliable-ah run panrathu** thaan real AI engineering.

---

## 1. LLMOps & Observability
Production-la user-ku enna nadakkuthu nu theriyama irukka koodathu:
* **Tracing (Langfuse / Arize Phoenix):** Ovvoru prompt, tool call, latency, and token cost-ah step-by-step ah track panrathu.
* **Semantic Caching (Redis):** Same meaning irukkura kelvi thirumba vantha, LLM call pannaama cache-la irunthe instant-ah (0ms, \$0 cost) answer kudukkurathu.
* **Model Routing & Fallbacks:** Simple tasks-ku fast/cheap model (Flash), complex tasks-ku Pro model; oru provider down aana automatic-ah backup provider-ku switch aagum.

---

## 2. Realtime Voice & Streaming AI
* **SSE (Server-Sent Events):** ChatGPT maari word-by-word text stream panna React UI-la SSE use pannuvom (user-ku wait panra feel irukkathu).
* **Voice-to-Voice (WebSockets / WebRTC):** Audio -> Text -> LLM -> Audio nu 3 step-ah pannaama, **Gemini Live / Realtime APIs** mooliyama direct-ah <300ms latency-la voice pesalam.

---

## 3. Computer Use & Browser Agents
API illatha websites-la work panna **Browser Agents** (Playwright / Puppeteer + Vision LLM) use aaguthu:
* Screen-ah screenshot eduthu, button enga irukku nu paathu click/type panni workflows automate pannum.

---

## 4. AI System Design (Scale)
* **Async Queues (BullMQ / Celery):** Periya PDF indexing, video processing maari heavy tasks-ah background worker-la run pannanum.
* **Rate Limiting & Token Budgets:** Oru user unlimited API calls panni bill-ah yerama irukka per-user token/request limits set pannanum.

---

## 5. Agentic Coding Mastery
* **Rules, Skills & MCP:** Repetitive instructions-ah **Rules/Skills**-ah save panni, DB/GitHub/Docs-ah **MCP** mooliyama connect panni, **Subagents** vachu parallel-ah coding & testing ship panrathu.

