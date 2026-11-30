# AI Learning Notes - 08: LLM APIs & Parameters

![LLM API Parameters](/notes/08-llm-params.jpg)

Python/JS la irunthu Gemini, OpenAI, or Claude APIs call pannum pothu, AI-oda behavior ah control panra main knobs (parameters) ithaan:

---

## 1. Temperature (0.0 to 2.0) — Creativity Knob
* **`0.0 - 0.2` (Deterministic):** Eppovume most probable, safe, factual answer kudukum. **Coding, Data Extraction, SQL, Classification** ku ithaan best.
* **`0.7 - 1.0` (Creative):** Konjam variety & creative ah yosikkum. **Content writing, Brainstorming, Marketing** ku best.
* **`> 1.2`:** Romba random & nonsense pesa aarambichidum (avoid pannunga).

---

## 2. Top-P (Nucleus Sampling: 0.0 to 1.0)
* AI next word select pannum pothu, top `P%` probability words la irunthu mattum choose pannum.
* **Rule of Thumb:** Onnu **Temperature** ah maathunga, illa **Top-P** ah maathunga — rendaiyum ore nerathula maatha vendam.

---

## 3. Max Tokens & Stop Sequences
* **`max_tokens`:** AI maximum evlo length ku reply pannalam nu limit podurathu. Cost control panna romba useful.
* **`stop_sequences`:** Oru specific word/symbol (e.g., `"\n\n"`, `"END"`) vantha AI udane stop aagidum.

---

## 4. Streaming (`stream=True`)
* Normal API call la full answer generate aana aprom thaan user ku theriyum (slow feel aagum).
* **Streaming** on panna, ChatGPT maari word-by-word real-time la output varum — **User Experience (UX)** romba fast ah irukkum.

---

## 5. Cost & Latency Optimization
* **Model Routing:** Simple tasks (classification, summary) ku fast/cheap model (e.g. Flash / Mini), complex reasoning ku big model (Pro) use pannunga.
* **Prompt Caching:** Same system prompt or large document ah thirumba thirumba anuppuna, caching use panni cost & speed ah 50-80% save pannalam.

