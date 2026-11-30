# AI Learning Notes - 09: RAG Architecture (Retrieval-Augmented Generation)

![RAG 2-Phase Architecture](/notes/09-rag-architecture.jpg)

## 1. RAG na enna? Yen venum?
AI-ku internet la irukkura general knowledge theriyum, aana **ungaloa company PDFs, private Database, illa latest codebase** paththi theriyathu.
* **RAG** na: User kelvi kekkum pothu, first ungaloda own data la irunthu **relevant info ah search panni eduthu**, atha AI-oda prompt la kuduthu answer panna vekkurathu.
* **Benefit:** Model ah re-train (fine-tune) panna thevai illa; zero hallucination oda accurate ah answer kudukum.

---

## 2. RAG epdi work aaguthu? (2 Phases)

### Phase A: Indexing (Data ah ready panrathu - One-time)
1. **Load:** PDF, Docs, illa Code files ah load panrathu.
2. **Chunking:** Periya document ah chinna chinna pieces (chunks - e.g., 500 words) ah split panrathu. *(Overlap vacha context cut aagathu).*
3. **Embeddings:** Ovvoru chunk-aiyum **numbers (vectors)** ah mathurathu. *(Same meaning irukkura words ku pakkathu pakkathu numbers varum).*
4. **Vector DB:** Antha vectors ah oru Vector Database (e.g., `Pinecone`, `Chroma`, `Qdrant`, `pgvector`) la store panrathu.

### Phase B: Retrieval & Generation (User kelvi kekkum pothu)
1. User kelviya **Embedding (vector)** ah mathurathu.
2. Vector DB la **Semantic Search** panni, athuku match aagura top 3-5 chunks ah edukkurathu.
3. Antha chunks + User kelviya serthu AI kitta kuduthu: *"Intha context ah mattum use panni answer sollu"* nu kekkurathu.

---

## 3. Pro Tips (Production RAG)
* **Hybrid Search:** Verum Vector search (meaning) mattum illama, **Keyword search (BM25)** serthu use panna exact names/IDs/error codes miss aagathu.
* **Re-ranking:** Top 20 results eduthu, oru Re-ranker model vachu top 3-5 ah filter panna accuracy romba adhigam aagum.

