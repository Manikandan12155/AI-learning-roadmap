# AI Learning Notes - 11: AI Evals (Evaluation & Testing)

![AI Evals Pipeline](/notes/11-ai-evals.jpg)

## 1. AI Evals na enna? Yen romba mukkiyam?
Normal coding la `if/else` irukkum, so unit test easy. Aana AI probabilistic — ore prompt ku sila time different answers varum.
* **"Vibe Check" (Thappu):** 2-3 vaati test panni *"nalla work aaguthu"* nu namburaathu.
* **AI Evals (Master Way):** 50 to 100+ real test cases vachu, automated ah **Accuracy, Hallucination Rate, Cost, and Latency** measure panrathu.

---

## 2. Evals Epdi Panrathu? (3 Types)

### A. Code-based Evals (Deterministic)
* Output valid JSON ah?
* Required keys ellam irukka?
* Exact keyword / regex match aagutha?
* Latency < 2 seconds ah?

### B. LLM-as-a-Judge (AI vechu AI ah test panrathu)
Innoru strong AI model (Judge) kitta:
> *"User kelvi ithu, Expected answer ithu, Namma AI kodutha answer ithu. 1 to 5 score kodu, and ethavathu hallucination irukka nu sollu."*
nu automatic ah grade panna vekkurathu.

### C. Human Eval (Golden Dataset)
Initial ah 20-50 tough cases ah neengale check panni **"Golden Dataset"** ready pannanum. Prompt or model maathum pothu ellam, intha dataset la score drop aagama irukka nu check pannanum.

---

## 3. Master Rule
> **If you can't measure it, you can't improve it.**
Prompt ah maathura ovvoru vaatiyum, Evals run panni score 80% la irunthu 92% ku yerucha illa kuranchucha nu paarunga!

