# AI Learning Notes - 04: Context Engineering

![Context Window & Lost in the Middle](/notes/04-context-window.jpg)

## 1. Context Engineering na enna?
Normal Prompt Engineering na **"Enna kelvi kekkurathu"** nu yosikkurathu.
Context Engineering na **"AI-oda memory (Context Window) kulla enna data, enna order la, evlo alavu poganum"** nu design panrathu.

---

## 2. Context Window kulla enna ellam irukkum?
Ovvoru vaatiyum neenga AI kitta pesum pothu, intha 5 vishayangal sernthu thaan AI kitta pogum:
1. **System Prompt / Rules:** AI epdi behave pannanum (Permanent instructions).
2. **Tool Definitions:** AI use panna koodiya tools list.
3. **Retrieved Data (RAG / Files):** Neenga attach panra files or database data.
4. **Conversation History:** Pazhaya messages.
5. **Current User Prompt:** Ippo neenga kekkura kelvi.

---

## 3. "Lost in the Middle" Problem (Romba Mukkiyam!)
AI kitta romba periya text/codebase kudutha, athu **start** (top) and **end** (bottom) la irukkura instructions ah nalla gnabagam vachukkum. Aana **middle** la irukkura important points ah miss pannidum!

**Solution:**
* Romba mukkiyamana rules ah **Start** (System Prompt) la vaiyunga.
* Exact task & constraints ah **End** (User Prompt) la vaiyunga.
* Reference data/logs ah **Middle** la vaiyunga.

---

## 4. Token Budget & Context Rot
* **Tokens:** AI words ah **tokens** ah count pannum (1 token ≈ 0.75 words).
* **Context Rot (Noise):** Thevai illatha pazhaya chats, 1000-line error logs, unrelated files ellam context la iruntha, AI-oda focus setharum (hallucinations adhigam aagum).
* **Best Practice:**
  * Pudhu task na **New Chat** open pannunga (Clean context).
  * Full file kudukama, exact ah thevaiyana function/lines mattum kudunga.
  * Chat romba perusaana, **Summarize / Compact** panni continue pannunga.

