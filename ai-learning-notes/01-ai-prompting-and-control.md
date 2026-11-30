# AI Learning Notes - 01: Prompting, Control & Mastery

![4-Part Prompt Formula](/notes/01-prompt-formula.jpg)

## 1. AI kitta yepdi pesurathu? (4-Part Prompt Formula)
Complex tasks ku intha 4-part structure use panna AI accurate ah output kudukum:
1. **Role:** AI-ku oru character kudunga. *(Ex: "Nee oru senior Python backend developer...")*
2. **Context:** Enna problem, ethukkaga panrom nu background sollunga.
3. **Task:** Exact ah enna venum nu clear ah sollunga.
4. **Constraints & Format:** Enna panna koodathu, output epdi irukanum nu sollunga. *(Ex: "Code mattum kodu, explanation venam", "Step-by-step ah sollu")*

> **Pro Tip:** `"Think step-by-step before answering"` nu sonna, AI thappu panrathu romba kammi aagum.

---

## 2. Ovvoru vaatiyum type pannama irukka enna panrathu?
* **Rules / System Instructions (One-time setup):** Role & Constraints ah oru vaati rule ah save pannita, every chat la athuve auto-apply aagum (Antigravity Rules / ChatGPT Custom Instructions / Gemini Gems).
* **Skills / Saved Prompts:** Adikkadi panra tasks (Code Review, Bug Fix, API creation) ku templates or Skills create panni vachikalam.
* **Daily Shortcut (2-Line Rule):**
  * **Chinna task:** Just **Task + Constraint** mattum 1-2 lines la sollunga. *(Ex: "Intha function la timeout issue fix pannu. Diff mattum kaatu.")*
  * **Periya / Complex task:** Full 4-part structure use pannunga.

---

## 3. AI ah yepdi control pandrathu?
* **System Rules:** AI epdi behave pannanum nu permanent rules set panrathu.
* **Examples kudunga (Few-shot):** 2-3 input/output examples kudutha, AI exact ah atha follow pannum.
* **Hallucination Stop Panna:** `"Unaku theriyala na guess pannatha, theriyala nu sollu"` nu strict ah sollunga.
* **Parameters (API use panna):**
  * `Temperature = 0.0 - 0.2` -> Strict, factual, coding ku best.
  * `Temperature = 0.7+` -> Creative writing, brainstorming ku best.
* **Verification:** AI kodukura code/answer ah appadiye nambama, `"ithula enna bugs varum?"`, `"test cases ezhuthu"` nu thirumba AI kittaye check panna sollunga.

---

## 4. AI Master Aagurathuku Roadmap
1. **Level 1 - Smart User (1-2 Weeks):** Prompting techniques (Zero-shot, Few-shot, Chain-of-Thought), daily coding & debugging ku smart ah use panrathu.
2. **Level 2 - AI Builder (1-2 Months):**
   * **LLM APIs:** Python vazhiya Gemini / OpenAI APIs call panrathu.
   * **RAG (Retrieval-Augmented Generation):** Own PDFs, Database, illa Codebase la irunthu AI answer panra maari build panrathu.
   * **AI Agents & Tools:** AI-ku tools (web search, file edit, DB query) kuduthu autonomous ah vela seiyura maari panrathu.
3. **Level 3 - AI Engineer (Ongoing):** Embeddings, Vector Databases, Fine-tuning (custom data vachu model train panrathu), Model Evaluation.
