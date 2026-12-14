# PRISM AI — Product Recommendation & Intelligence for Solution Matching

Prototipe **PRISM AI** (*Product Recommendation & Intelligence for Solution Matching*) untuk katalog produk **PT Len Industri (Persero) / DEFEND ID**, dibangun dengan arsitektur **n8n RAG + PostgreSQL (`pgvector`) + Google Gemini + Vite React Tailwind (desain Leno Light & Dark Mode)**.

---

## Struktur Project

```text
prism-ai/
├── data_clean/                 # 7 transkripsi OCR bersih brosur PT Len + 1 registri alias (UTF-8, siap ingest n8n)
├── db/
│   └── init.sql                # Skema PostgreSQL + pgvector (knowledge_documents, document_chunks, demo_prompt_logs)
├── docs/                       # SRS, Business Flow, Blueprint Demo Awal & Playbook Vibe Coding
├── frontend/                   # Aplikasi Web Vite + React + TypeScript + Tailwind CSS (UI ala Leno Light/Dark)
│   ├── src/data/products.ts    # Katalog 17 produk Electronic System PT Len
│   ├── src/lib/docParser.ts    # Ekstraktor dokumen MoM (.pdf, .docx, .txt, .md) di browser
│   └── src/App.tsx             # Front page Katalog + Panel Upload MoM & AI Solution Matcher
├── n8n-workflows/
│   ├── WF-1-Train-Data-Clean.json  # Workflow n8n: Ingest data_clean/ -> Split per produk -> Embed -> pgvector
│   └── WF-2-PRISM-RAG-Demo.json    # Workflow n8n: Webhook RAG (/webhook/prism-demo-chat) + Gemini + Sitasi
├── docker-compose.yml          # Container PostgreSQL (pgvector:pg16) + n8n (dengan mount ./data_clean)
└── .env.example                # Template variabel environment lokal
```

---

## Cara Menjalankan di Lokal (Tim Developer)

### Prasyarat
- **Docker Desktop** (Engine running)
- **Node.js v20+**
- **Google Gemini API Key** (dari https://aistudio.google.com/apikey)

### 1. Siapkan Environment & Jalankan Container (`pgvector` + `n8n`)
```bash
cp .env.example .env
docker compose up -d
```
- `prism-postgres` (`pgvector`) aktif di port `5433` (internal Docker: `prism-postgres:5432`, db: `prism_rag`, user: `prism`, pass: `prism_local_dev`)
- `prism-n8n` aktif di **http://localhost:5678**

### 2. Setup Credentials & Import Workflow `n8n`
Buka **http://localhost:5678**, lalu buat 2 **Credentials**:
1. **Google Gemini (PaLM) Api** — masukkan API Key Gemini kamu.
2. **Postgres** — Host: `prism-postgres`, Database: `prism_rag`, User: `prism`, Password: `prism_local_dev`, Port: `5432`, SSL: `Disable`.

Kemudian import 2 file dari folder `n8n-workflows/` (**`⋮` → Import from File...**):
1. **`WF-1-Train-Data-Clean.json`** → klik **Execute** untuk mengindeks seluruh 8 file di `data_clean/` (76 vector chunks) ke tabel `n8n_prism_vectors`.
2. **`WF-2-PRISM-RAG-Demo.json`** → klik **Publish** agar webhook `POST http://localhost:5678/webhook/prism-demo-chat` aktif.

### 3. Jalankan Frontend (`Vite + React + Tailwind`)
```bash
cd frontend
npm install
npm run dev
```
Buka **http://localhost:5173** di browser:
- Jelajahi **17 produk PT Len** di halaman depan (tersedia pencarian, filter kategori, modal detail spesifikasi, dan toggle **Light Mode Merah Len ↔ Dark Mode Navy Len**).
- Unggah file **MoM (`.pdf`, `.docx`, `.txt`, `.md`)** atau ketik kebutuhan pelanggan di bagian bawah untuk mendapatkan rekomendasi produk, deteksi *Technical Gaps*, dan sitasi halaman brosur secara langsung.

---

## Catatan Keamanan
- **API Key LLM dan kredensial database tidak disimpan di repository ini** (hanya di Credentials `n8n`).
- File `.env` dan folder `Source/` (dokumen PDF/PPTX mentah) dikecualikan melalui `.gitignore`.
