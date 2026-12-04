<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.svg">
  <img alt="llmqa: ask questions about your PDFs." src=".github/readme/hero-light.svg">
</picture>

Upload a PDF and ask questions about it. Answers come from the document's own text. The backend is FastAPI with LangChain, the frontend is React with Vite, and uploads are kept in S3.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/how-it-works-dark.svg">
  <img alt="How llmqa works: a PDF is stored in S3, split into chunks, embedded into a FAISS index; a question is embedded, the three closest chunks are retrieved, and an OpenAI model answers from them." src=".github/readme/how-it-works-light.svg">
</picture>

1. **Store:** `POST /api/service/upload` takes a PDF, gives it a new session id and saves it to S3 as `<session>.pdf`.
2. **Split:** PyMuPDF reads the text and LangChain cuts it into 1,000-character chunks with 200 characters of overlap.
3. **Embed:** OpenAI embeddings of the chunks go into a FAISS index held in memory for that session.
4. **Ask:** `POST /api/service/question` embeds the question, pulls the 3 closest chunks and has an OpenAI model answer from them in a RetrievalQA chain.
5. **History:** each question and answer is kept with the session, and `DELETE /api/service/delete?session=<id>` drops the session, its index and its S3 object.

## Run it

Backend (`server/`):

```bash
cd server
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # OPENAI_API_KEY, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET_NAME, AWS_REGION
PORT=8000 python server.py
```

Frontend (repo root):

```bash
npm install
npm run dev
```

`src/App.jsx` calls the deployed backend at `https://llmqa.onrender.com`. Point those URLs at `http://localhost:8000` to use your own.

## API

All routes are under `/api/service`.

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| POST | `/upload` | `file` (multipart, PDF only) | `{"message", "session"}` |
| POST | `/question` | `{"session", "question"}` | the session's question and answer history, and `llm_response` |
| POST | `/sessions` | `{"session"}` | the session's question and answer history |
| DELETE | `/delete?session=<id>` | none | removes the session, its index and the PDF from S3 |
