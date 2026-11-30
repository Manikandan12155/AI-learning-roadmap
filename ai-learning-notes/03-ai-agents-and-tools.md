# AI Learning Notes - 03: AI Agents & Tools

![AI Agent Think-Act-Observe Loop](/notes/03-agent-loop.jpg)

## 1. Normal AI (Chatbot) vs AI Agent
* **Normal AI (Chatbot):** Neenga question ketta, text ah mattum reply pannum. Athala unga files ah edit pannaavo, terminal la command run pannaavo mudiyathu. *(Ex: Normal ChatGPT chat)*
* **AI Agent:** Athuku **Brain (LLM) + Hands (Tools)** rendume irukkum. Neenga oru goal sonna, athuve plan panni, files read panni, code edit panni, test run panni mudikkum. *(Ex: Antigravity)*

---

## 2. AI Agent epdi vela seiyuthu? (The Agent Loop)
Oru AI Agent 3 steps ah thirumba thirumba loop la seiyum:
1. **Think (Yosikkum):** "Intha goal ah mudikka first enna pannanum?"
2. **Act (Tool use pannum):** File read pannum, search pannum, illa command run pannum.
3. **Observe (Result paakum):** Command pass aacha illa error vanthucha nu paathu, adutha step ah decide pannum.

Goal mudiyura varaikkum intha **Think -> Act -> Observe** loop nadakkum.

---

## 3. Tools na enna?
Tools na AI-ku kudukura **actions/capabilities**:
* **File Tools:** `read_file`, `write_file`, `edit_file` (Code paaka & maatha).
* **Execution Tools:** `run_command` (Tests run panna, server start panna, git commands poda).
* **Search Tools:** `search_web` (Latest docs/errors search panna).
* **Custom / MCP Tools:** Ungaloda own Database, Jira, Slack, illa APIs kooda connect panna mudiyum.

---

## 4. AI Agent ah epdi control pandrathu?
Agent kitta power athigama irukkura naala, control romba mukkiyam:
* **Clear Goal & Scope:** "Intha oru file la mattum change pannu, vera ethaiyum touch pannatha" nu clear ah sollunga.
* **Rules & Guardrails:** Permanent rules (`.gemini/rules`) set panni, Agent enna panna koodathu nu lock pannalam.
* **Verification:** "Code edit pannathuku aprom test run panni pass aagutha nu check pannu" nu sollunga.
* **Subagents:** Periya task ah iruntha, oru main agent kitta koduthu, athu chinna chinna subagents ah pirichu vela vaangura maari use pannalam.

