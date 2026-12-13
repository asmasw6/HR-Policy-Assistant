# HR Policy Assistant (RAG)

A Retrieval-Augmented Generation (RAG) API that answers employee questions about company policies (vacation, salary, working hours, remote work) using only the content of the policy documents.

## How it works

1. **Ingest:** policy documents are split into chunks and stored in Pinecone as documents. Pinecone embeds the `chunk_text` field automatically (integrated embedding with `llama-text-embed-v2`).
2. **Retrieve:** the user's question is sent as plain text, and Pinecone returns the most semantically similar chunks.
3. **Generate:** the retrieved chunks are passed to an LLM as context, and the model answers only from that context.
4. **Cite:** the response includes the source policy and relevance score.

## Tech stack

- TypeScript, NestJS
- Pinecone (Documents API, integrated embeddings)
- LLM: <add the model/provider you use>

## Example

**Request**

```json
{ "text": "How many vacation days do I get per year?" }
```

**Response**

```json
{
  "answer": "Full-time employees receive 21 days of paid annual leave per year, increasing to 25 days after 5 years of service.",
  "sources": [{ "source": "vacation-policy", "score": 0.49 }]
}
```
![Ask endpoint example]<img src="Capture.PNG" alt="Executive Overview" width="500">

## API endpoints

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/rag/stats` | - | Index statistics (record count per namespace) |
| POST | `/rag/chunk` | `{ "text": "..." }` | Preview how a text is split into chunks |
| POST | `/rag/store` | `{ "text": "...", "source": "vacation-policy" }` | Chunk a document and store it in Pinecone |
| POST | `/rag/search` | `{ "text": "..." }` | Retrieve the most relevant chunks for a query (no LLM) |
| POST | `/rag/ask` | `{ "text": "..." }` | Retrieve context and generate an answer with citations |

## Project structure

- `rag.controller.ts`: REST endpoints
- `rag.service.ts`: chunking, ingestion (`store`), and question answering (`ask`)
- `pinecone.service.ts`: upsert, search, and stats against the Pinecone index
- `llm.service.ts`: answer generation from retrieved context

## Getting started

```bash
git clone <your-repo-url>
cd <repo>
npm install
cp .env.example .env   # add your keys
npm run start:dev
```


## Notes

- The sample policies in `seed-data.ts` are fictional and for testing only.
- The model is instructed to answer only from the retrieved context, and to say so when the answer isn't in the documents.