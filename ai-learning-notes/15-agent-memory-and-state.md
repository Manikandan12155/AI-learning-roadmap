# AI Learning Notes - 15: Agent Memory & State Management

![Agent State Graph & Memory](/notes/15-state-graph.jpg)

## 1. Agent Memory (Short-Term vs Long-Term)
Normal chat close panna, AI ellathaiyum maranthudum. Production agents ku 2 types of memory venum:
* **Short-Term Memory (Thread/Session):** Current conversation history & intermediate tool results.
* **Long-Term Memory (Persistent):** User preferences, past mistakes, and learned facts ah Database (Vector DB / SQL) la save panni, next week vanthaalum gnabagam vachukkurathu.

---

## 2. State Graphs (LangGraph Pattern)
Complex agents oru linear loop la illama, **State Machine (Graph)** maari work aagum:
* **Nodes:** Ovvoru step (e.g., `Research`, `Write Code`, `Run Tests`, `Fix Error`).
* **Edges (Conditions):** Tests pass aana -> `Finish`. Fail aana -> thirumba `Fix Error` node ku pogum.
* **Checkpointing:** Oru step la server crash aanaalum, athe state la irunthu resume panna mudiyum (Human-in-the-loop approval ku romba useful).

