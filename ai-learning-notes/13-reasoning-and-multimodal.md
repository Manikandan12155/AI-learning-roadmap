# AI Learning Notes - 13: Reasoning Models & Multimodal AI

## 1. Standard LLMs vs Reasoning (Thinking) Models
Normal LLMs direct ah answer generate pannum. Aana **Reasoning / Thinking Models** (e.g., Gemini Thinking, OpenAI o3) answer solrathuku munnadi, internal ah **hidden Chain-of-Thought** la deep ah yosikkum.

### Prompting Rules (Romba Mukkiyam!):
* **Over-prompt pannatheenga:** *"Think step-by-step"* nu poda thevai illa — model athuve already step-by-step ah thaan yosikkum.
* **Keep it Short & Clear:** Goal + Constraints mattum crisp ah kudunga.
* **Thinking Budget:** API la `thinking_budget` or `reasoning_effort` (low/medium/high) control panni cost & speed ah balance pannalam.
* **Use Case:** Complex debugging, math, system architecture, algorithm design.

---

## 2. Multimodal AI (Text + Image + Audio + Video)
Modern AI models verum text mattum illa, **ellathaiyum ore nerathula** purinjukkum:
* **Images / Screenshots:** UI bug screenshot kudutha, athula irukkura CSS/layout issue ah fix pannum.
* **PDFs / Diagrams:** Architecture diagram or 100-page PDF kuduthu direct ah Q&A pannalam.
* **Audio / Video:** Meeting recording or screen recording kuduthu summary & action items edukkamudiyum.

