# AI Learning Notes - 14: Fine-Tuning & Local LLMs

## 1. RAG vs Fine-Tuning (Eppo Ethu Use Pannanum?)
* **RAG Use Pannunga:** Unga data **adikkadi maaruthu** (DB, docs, daily updates) illa **exact facts** venum na.
* **Fine-Tuning Use Pannunga:** Model-oda **tone, format, domain language, or behavior** ah permanent ah maathanum na (e.g., medical/legal style, specific code pattern).

---

## 2. Fine-Tuning (LoRA / QLoRA)
Full model ah train panna crores selavu aagum. Athuku bathila **LoRA (Low-Rank Adaptation)** use pannuvanga:
* Original model weights ah freeze panni, **1% extra adapter weights** ah mattum train panrathu.
* **QLoRA:** Model ah 4-bit la compress panni, single consumer GPU (e.g. RTX 4090 / Colab) laye train panrathu.

---

## 3. Local / Open-Source LLMs (Zero API Cost & 100% Privacy)
Cloud API (Gemini/OpenAI) use pannaama, unga own machine/server laye AI run pannalam:
* **Models:** Llama, Qwen, Mistral, DeepSeek.
* **Tools:**
  * **Ollama:** Laptop la 1 command la local AI run panna (`ollama run qwen2.5-coder`).
  * **vLLM:** Production server la high-speed ah serve panna.
* **Quantization (GGUF / AWQ):** Periya model ah (e.g., 16GB -> 4GB) compress panni, quality romba koraiyama normal RAM/GPU la run panrathu.

