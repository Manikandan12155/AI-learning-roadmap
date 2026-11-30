# AI Learning Notes - 10: Custom Agents & MCP

![MCP Universal USB-C Hub](/notes/10-mcp-usb-c.jpg)

## 1. Custom AI Agent Build Panrathu Epdi?
Oru custom agent build panna 4 vishayangal venum:
1. **LLM (Brain):** Gemini / Claude / GPT.
2. **System Prompt (Role & Rules):** Agent enna pannanum, epdi behave pannanum.
3. **Tools (Hands):** Python functions (e.g., `search_db`, `send_email`, `run_sql`).
4. **Memory / Loop:** `Think -> Call Tool -> Get Result -> Repeat` until goal is done.

---

## 2. Multi-Agent Systems (Teamwork)
Orey Agent kitta ella velaiyum kudutha confuse aagum. Athuku bathila **Specialized Agents** create pannalam:
* **Researcher Agent:** Data collect pannum.
* **Coder Agent:** Code ezhuthum.
* **Reviewer Agent:** Bugs & security check pannum.
* **Coordinator:** Ellathaiyum manage pannum.

---

## 3. MCP (Model Context Protocol) na enna?
Munnadi, ovvoru AI app-ukum (Antigravity, Claude, Cursor) ovvoru maari custom tool code ezhuthanum.
* **MCP** na oru **Universal USB-C Port** maari!
* Neenga oru vaati oru **MCP Server** (e.g., unga Postgres DB, GitHub, Slack, or Jira ku) ezhuthita, atha **entha AI client la venalum** plug-and-play maari connect pannikalam.

---

## 4. Agent Failure Modes (Careful ah irukka vendiyathu)
* **Infinite Loop:** Agent orey tool ah thirumba thirumba call pannite irukkum -> Always set `max_iterations` (e.g., max 10 steps).
* **Wrong Tool / Bad Args:** Tool descriptions clear ah illana AI thappana tool ah call pannum -> Tool docstring & parameter types clear ah kudunga.

