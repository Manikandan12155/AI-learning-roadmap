# AI Learning Notes - 02: Prompt Engineering

![Prompt Engineering Techniques](/notes/02-prompt-engineering.jpg)

## 1. Prompt Engineering na enna?
AI kitta irunthu **exact ah, accurate ah, namma expect panra format la** output vaanga, namma question ah structure panni kekkura skill thaan Prompt Engineering.

---

## 2. Top 6 Prompting Techniques

### A. Zero-Shot Prompting (Direct Question)
Enta example-um kudukama direct ah keekkurathu. Simple tasks ku ithu podhum.
* **Example:** `"Intha Python error enna nu sollu: KeyError: 'user_id'"`

### B. Few-Shot Prompting (Examples Kuduthu Kekkurathu)
AI ku 2-3 examples kuduthu, "athe maari ithukum pannu" nu solrathu. Format & tone exact ah vara ithu romba useful.
* **Example:**
  ```text
  Input: "Server down" -> Category: Critical
  Input: "Button color change" -> Category: UI
  Input: "Login slow" -> Category:
  ```

### C. Chain-of-Thought (CoT) - Step-by-Step Thinking
Complex logic, math, illa debugging ku AI direct ah answer sollaama, step-by-step ah yosichu answer panna vekkurathu.
* **Magic Phrase:** `"Think step-by-step before giving the final answer."`
* **Result:** Mistakes & hallucinations romba kammi aagum.

### D. Role / Persona Prompting
AI ku oru expert role kudutha, antha level ku yetha maari deep ah answer pannum.
* **Example:** `"Nee oru Cyber Security Expert. Intha login API la enna security vulnerabilities irukku nu check pannu."`

### E. Delimiters Use Pandrathu (Clear Separation)
Prompt la irukkura instructions-aiyum, data/code-aiyum pirichu kaatta `"""`, `---`, or `<code/>` tags use panrathu.
* **Example:**
  ```text
  Summarize the below text in 3 bullet points:
  """
  [Unga periya text inga]
  """
  ```

### F. Output Formatting
Output epdi irukanum nu clear ah sollunga:
* `"Give output in JSON format with keys: name, error, fix"`
* `"Compare both in a Markdown table"`
* `"Code mattum kodu, explanation venam"`

---

## 3. Common Mistakes (Avoid Pannunga)
* **Romba vague ah kekkurathu:** *"Enakku oru website pannu"* -> Thappu. *"React + Tailwind use panni oru login page pannu"* -> Correct.
* **Orey prompt la 10 vela kekkurathu:** Periya task ah chinna steps ah pirichu ovvonna kelunga.
* **Context kudukama irukkurathu:** Enna language, enna version, enna error log nu sollunga.

---

## 4. Pro Secret: Iterative Prompting
First time laye 100% perfect prompt ezhutha mudiyathu.
1. First oru simple prompt kudunga.
2. Output paathutu enna miss aaguthu nu paarunga.
3. `"Ithu okay, aana ithula error handling add pannu and short ah maathu"` nu refine pannunga.

