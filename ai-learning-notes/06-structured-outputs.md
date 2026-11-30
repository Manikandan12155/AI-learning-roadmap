# AI Learning Notes - 06: Structured Outputs & Function Calling

![Structured Outputs Pipeline](/notes/06-structured-outputs.jpg)

## 1. Problem Enna?
Normal ah AI kitta `"JSON la kodu"` nu sonna, athu sila time:
* Extra text serthu kudukum (`"Here is your JSON: ```json ... ```"`),
* Key names ah maathi podum,
* Illa invalid JSON format kuduthudum.

Ithu unga Python/JS code la `json.loads()` pannum pothu **crash** aagum.

---

## 2. Structured Outputs (JSON Schema / Pydantic)
Production AI apps la, AI-oda output ah **100% strict schema** la lock pannuvanga.
* **Epdi work aaguthu:** Neenga oru **Pydantic model** or **JSON Schema** define panni API ku anuppuna, AI model antha exact keys, types (`str`, `int`, `bool`, `list`) ah thavira vera ethaiyume output panna mudiyathu.
* **Example (Python Pydantic):**
  ```python
  class BugReport(BaseModel):
      file_name: str
      severity: Literal["low", "medium", "high"]
      line_number: int
      fix_summary: str
  ```
* **Result:** 100% type-safe, zero parsing errors!

---

## 3. Function Calling (Tool Calling)
AI-ku unga code la irukkura functions ah **call** panna theriyathu — aana **eppadi call pannanum nu JSON format la solla theriyum**.
* **Flow:**
  1. Neenga AI kitta tools list kuduppeenga *(Ex: `get_weather(city: str)`, `query_db(sql: str)`)*.
  2. User kelvi ketta, AI text reply pannama: `{"tool": "get_weather", "args": {"city": "Chennai"}}` nu **structured JSON** kudukum.
  3. Unga Python code antha function ah run panni, result ah thirumba AI kitta kudukum.
  4. AI antha result ah vachu user ku final answer sollum.

> **Note:** Ithaan **AI Agents & MCP** ellathukum base!

