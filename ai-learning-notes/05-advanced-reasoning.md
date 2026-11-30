# AI Learning Notes - 05: Advanced Reasoning Patterns

![Advanced Reasoning Patterns](/notes/05-advanced-reasoning.jpg)

Normal ah AI kitta kelvi ketta, athu ore shot la answer sollum. Aana **complex bugs, architecture design, math, or logic** ku intha 4 advanced reasoning patterns use panna AI accuracy romba adhigam aagum:

---

## 1. ReAct (Reason + Act)
AI-ku **yosikkurathum (Reason)** + **tool use panrathum (Act)** serthu panra pattern.
* **Flow:** `Thought` -> `Action (Tool)` -> `Observation (Result)` -> repeat.
* **Example:** Bug fix panna sonna, AI first yosikkum ("Log file paakanum"), aprom file read pannum, aprom error paathu adutha step decide pannum. (Agents ellam ithaan use pannuthu).

---

## 2. Self-Consistency (Majority Vote)
Orey tough question ah AI kitta **3 to 5 times** (different reasoning paths la) run panni, athula **ethu majority ah varutho** atha final answer ah edukkurathu.
* **Why:** Oru vaati AI random ah thappu pannaalum, 5 vaati la 4 vaati correct answer thaan varum.
* **Use case:** Complex calculations, critical code logic verification.

---

## 3. Reflexion (Self-Critique & Fix)
AI kodutha answer ah **AI kittaye thirumba check panna solli**, thappu iruntha athuve fix panna vekkurathu.
* **2-Step Prompt:**
  1. *"Intha problem ku solution kodu."*
  2. *"Ippo nee kodutha solution la enna edge cases, bugs, or security issues irukku nu critique pannu. Athuku aprom improved final version kodu."*
* **Result:** First draft ah vida 2x better & bug-free output kidaikum.

---

## 4. Tree of Thoughts (ToT)
Orey vazhila yosikkama, **multiple options / branches** ah explore panni, best option ah choose panrathu.
* **Prompt Idea:** *"Intha architecture problem ku 3 different approaches sollu. Ovvoru approach-oda pros, cons, and performance impact ah compare panni, ethu best nu recommend pannu."*
* **Use case:** System design, database schema, performance optimization.

