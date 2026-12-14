# PRISM AI — Blueprint Demo Awal (Simple RAG & Prompt Playground)

**Versi:** 0.5 (PoC / AI Demo Edition — Tanpa Auth & RBAC)  
**Target:** Demo cepat kapabilitas AI RAG PRISM (PT Len Industri / DEFEND ID) dalam **1–2 hari kerja (mode Vibe Coding)**  
**Sumber Bahan Knowledge Base:** Folder [data_clean/](file:///d:/KERJA%20MUTHIA/PRISM/data_clean/00_README_and_Alias_Registry.txt) (7 brosur OCR bersih + 1 registri alias)  
**Tech Stack:** `n8n RAG` + `PostgreSQL (pgvector) / Supabase` + `Vite + React + Tailwind CSS`

---

## 1. Software Requirements Specification (SRS) — Versi Demo Awal

### 1.1 Tujuan & Batasan Ruang Lingkup (Scope)
Versi ini adalah **prototipe demo awal (Proof of Concept / Alpha Demo)** yang berfokus membuktikan satu hal utama: **AI RAG PRISM mampu membaca seluruh katalog produk PT Len (`data_clean/`), memahami kebutuhan/prompt operasional pengguna, merekomendasikan produk atau paket solusi yang akurat lengkap dengan sitasi halaman, dan jujur melaporkan celah (*gap*) tanpa halusinasi.**

| Termasuk di Demo Awal (In-Scope) | Ditiadakan Sementara (Out-of-Scope Demo) |
| :--- | :--- |
| Ingestion / "Training Bahan" RAG dari folder `data_clean/*.txt` ke Vector Store via `n8n` | Login, SSO, MFA, dan RBAC (Marketing vs PO vs Admin) |
| Resolusi alias produk (`MANDHALA MK2` / `AXYS-CMS`, `CENTRINAV` / `NDDU`, `OMNICOM-NV` / `OMNICORE-NV`, `Link ID` / `TDL`) | Workflow approval bertingkat PO & manajemen proyek penuh |
| **UI Prompt Playground (`Vite + Tailwind`)** untuk input prompt/MoM bebas + tombol preset skenario demo | Generator file PowerPoint `.pptx` & watermark otomatis |
| Output terstruktur: Rekomendasi Produk/Bundle, Matriks Kecocokan & Gap, Sitasi File & Halaman | Upload dokumen kompleks dengan OCR real-time & antivirus scan |
| Riwayat percobaan prompt & log hasil uji coba demo | Audit log kepatuhan penuh & integrasi ERP/CRM |

---

### 1.2 Functional Requirements (FR)

| ID | Kebutuhan Fungsional | Deskripsi Singkat & Kriteria Sukses |
| :--- | :--- | :--- |
| **FR-01** | **Ingestion & Indexing Bahan (`WF-1`)** | Workflow `n8n` membaca seluruh file `.txt` di `data_clean/`, memecah teks secara bersih pada pembatas `--- PRODUCT BOUNDARY ---` dan `=== PAGE `, menyertakan metadata (`source_file`, `canonical_product`, `aliases`, `page`), membuat *vector embedding*, dan menyimpannya ke Vector Store (`pgvector`). |
| **FR-02** | **Antarmuka Uji Prompt (Prompt Playground UI)** | Aplikasi web `Vite + Tailwind` menyediakan area input teks untuk mengetik pertanyaan atau *paste* ringkasan rapat (MoM), disertai **3–5 tombol Preset Skenario Demo** agar penguji bisa langsung klik tanpa mengetik dari nol. |
| **FR-03** | **RAG Retrieval & Solution Matching (`WF-2`)** | Saat prompt dikirim ke Webhook `n8n`, sistem melakukan *semantic vector search* (Top-K chunks) ke Vector Store, mencocokkan bahasa kebutuhan operasional dengan kapabilitas produk PT Len (termasuk rekomendasi kombinasi lintas produk). |
| **FR-04** | **Sitasi Wajib & Anti-Halusinasi** | Setiap jawaban AI **wajib** mencantumkan sumber dokumen dan nomor halaman (`source_file` + `page`). Jika angka teknis (daya, bobot, jarak, dimensi, harga) tidak tercantum di brosur (`NOT SPECIFIED IN BROCHURE`), AI wajib menyatakan celah teknis (*Technical Gap*) secara jujur dan tidak mengarang angka. |
| **FR-05** | **Tampilan Hasil Terstruktur & Riwayat Sesi** | UI menampilkan hasil jawaban dalam format rapi (Ringkasan Solusi, Badge Produk Rekomendasi, Daftar Sitasi Sumber, dan Kotak Peringatan Gap), menyimpan riwayat prompt selama demo (DB / `localStorage`), serta menyediakan tombol *Copy Result* dan *Clear Session*. |
| **FR-06** | **Tambah Catatan Bahan Cepat (Opsional)** | Formulir/endpoint sederhana untuk menambah potongan teks tambahan (mis. catatan spesifikasi tambahan dari PO) dan langsung mengindeksnya ke `n8n WF-1` tanpa perlu mengubah kode. |

---

### 1.3 Non-Functional Requirements (NFR Ringkas untuk Demo)

| Aspek | Target Minimum Demo Awal |
| :--- | :--- |
| **Performa & Responsivitas** | Waktu respons RAG end-to-end **≤ 15 detik** dengan indikator *loading status* yang jelas di UI agar terasa responsif saat presentasi. |
| **Keamanan Dasar Demo** | API Key LLM dan kredensial database **hanya disimpan di `n8n`**, tidak pernah ditaruh di kode frontend `Vite`. Gunakan Vite proxy (`/api/rag`) atau header rahasia sederhana ke webhook `n8n` dan atur CORS. |
| **Akurasi & Kualitas Data** | 100% bahan berasal dari folder `data_clean/` (UTF-8 bersih, tanpa *mojibake*), zero cross-product chunk mixing berkat pemisah `--- PRODUCT BOUNDARY ---`. |
| **Usability & UI** | Tampilan bersih, modern, responsif (desktop/laptop presentasi), kontras teks jelas, serta pesan error ramah jika `n8n` sedang offline atau timeout. |

---

## 2. Business Flow & Diagram Sistem

### 2.1 Activity Diagram (End-to-End: Training Bahan → RAG → Uji Prompt di UI)

```mermaid
flowchart TD
    Start(["Mulai Demo / Setup"]) --> A1["Siapkan file teks bersih di folder data_clean/"]
    A1 --> A2["Jalankan n8n WF-1: Read File & Extract Text"]
    A2 --> A3["Split teks per produk (delimiter: --- PRODUCT BOUNDARY ---)"]
    A3 --> A4["Attach metadata (product, aliases, source_file, page)"]
    A4 --> A5["Generate Embeddings & Simpan ke Vector DB (pgvector)"]
    A5 --> CheckIdx{"Semua 7 brosur\nsudah terindeks?"}
    CheckIdx -->|"Belum / Perlu Update"| A2
    CheckIdx -->|"Sudah Siap"| U1["User membuka UI Prompt Playground (Vite + Tailwind)"]

    U1 --> U2{"Pilih metode input"}
    U2 -->|"Klik Preset"| U3["Muat contoh skenario MoM / pertanyaan PT Len"]
    U2 -->|"Ketik Manual"| U4["User ketik prompt atau paste teks MoM"]
    U3 --> U5["Klik tombol 'Tanya PRISM AI'"]
    U4 --> U5

    U5 --> R1["Kirim POST JSON ke n8n WF-2 Webhook"]
    R1 --> R2["Embed query user & cari Top-K chunk relevan di pgvector"]
    R2 --> R3{"Chunk relevan\nditemukan?"}
    R3 -->|"Tidak ada kecocokan"| R4["LLM susun respons: Tidak cocok / Unmet Demand"]
    R3 -->|"Ada kecocokan"| R5["LLM sintesis rekomendasi produk, sitasi halaman & deteksi gap"]
    R4 --> R6["Simpan riwayat ke tabel demo_prompt_logs"]
    R5 --> R6
    R6 --> U6["UI tampilkan Ringkasan, Produk, Tabel Fit-Gap & Sitasi"]

    U6 --> Eval{"Lanjut uji prompt lain?"}
    Eval -->|"Ya (Follow-up / Skenario Baru)"| U2
    Eval -->|"Selesai Demo"| End(["Selesai"])
```

---

### 2.2 Sequence Diagram (Interaksi Real-Time Antar Komponen)

```mermaid
sequenceDiagram
    autonumber
    actor Tester as User / Tim Demo
    participant UI as Frontend UI (Vite + Tailwind)
    participant N8N1 as n8n WF-1 (Ingest / Training RAG)
    participant N8N2 as n8n WF-2 (RAG Prompt Engine)
    participant DB as PostgreSQL + pgvector
    participant LLM as Embedding & LLM API

    rect rgb(235, 245, 255)
        Note over Tester, LLM: FASE A — Training Bahan & Vector Indexing (1x di awal atau saat data berubah)
        Tester->>N8N1: Trigger Manual / Webhook Ingest (data_clean/*.txt)
        N8N1->>N8N1: Parse metadata & split per PRODUCT BOUNDARY
        N8N1->>LLM: Request vector embeddings untuk tiap chunk
        LLM-->>N8N1: Return embedding vectors
        N8N1->>DB: Upsert ke knowledge_documents & document_chunks
        DB-->>N8N1: Konfirmasi indeks tersimpan
        N8N1-->>Tester: Status OK (Total chunks terindeks)
    end

    rect rgb(235, 255, 240)
        Note over Tester, LLM: FASE B — Uji Coba Prompt di UI Playground
        Tester->>UI: Input prompt / klik preset skenario & klik Kirim
        UI->>UI: Tampilkan loading state
        UI->>N8N2: POST /webhook/prism-demo-chat { session_id, prompt }
        N8N2->>LLM: Generate embedding untuk prompt user
        LLM-->>N8N2: Return query vector
        N8N2->>DB: Similarity Search Top-K di document_chunks
        DB-->>N8N2: Return Top-K chunks + metadata (source_file, page, aliases)
        N8N2->>LLM: Kirim System Prompt (Strict Citation) + Retrieved Chunks + Prompt User
        LLM-->>N8N2: Return JSON terstruktur (answer, products, gaps, citations)
        N8N2->>DB: Insert log percobaan ke demo_prompt_logs
        N8N2-->>UI: HTTP 200 JSON Response
        UI-->>Tester: Render kartu jawaban, badge produk, sitasi & peringatan gap
    end
```

---

### 2.3 Entity Relationship Diagram (ERD — 3 Tabel Minimalis)

Cukup **3 tabel saja** di PostgreSQL (`pgvector`) agar sederhana, cepat di-deploy, namun tetap rapi untuk menyimpan indeks RAG sekaligus log evaluasi demo:

```mermaid
erDiagram
    KNOWLEDGE_DOCUMENTS {
        uuid id PK
        varchar doc_code UK
        varchar source_file
        varchar source_sha256
        varchar canonical_product
        text aliases
        varchar specs_status
        timestamp indexed_at
    }

    DOCUMENT_CHUNKS {
        uuid id PK
        uuid document_id FK
        varchar page_ref
        text content
        jsonb metadata
        vector embedding
        timestamp created_at
    }

    DEMO_PROMPT_LOGS {
        uuid id PK
        varchar session_id
        text user_prompt
        text ai_summary
        jsonb recommended_products
        jsonb citations_json
        jsonb technical_gaps_json
        int latency_ms
        timestamp created_at
    }

    KNOWLEDGE_DOCUMENTS ||--o{ DOCUMENT_CHUNKS : "memiliki banyak chunk"
```

> **Catatan Implementasi Cepat:** Jika di `n8n` kamu memakai node bawaan **`Postgres PGVector Store`**, `n8n` bisa otomatis membuat tabel vektornya sendiri (`document_chunks` berisi `id`, `text`, `metadata`, `embedding`). Kamu cukup memastikan field `source_file`, `canonical_product`, `aliases`, dan `page` masuk ke kolom `metadata` JSONB, lalu tambahkan 1 tabel `demo_prompt_logs` untuk mencatat riwayat uji coba prompt!

---

## 3. Tech Stack Sederhana (Mode Demo Cepat)

| Layer | Teknologi Pilihan | Kenapa Ini Paling Cepat untuk Vibe Coding? |
| :--- | :--- | :--- |
| **Bahan Data (Sudah Siap)** | Folder `data_clean/*.txt` | Sudah bersih dari OCR korup, tinggal langsung disedot `n8n` tanpa perlu bikin parser PDF/Vision dulu. |
| **RAG Orchestrator** | **n8n** (Docker lokal atau n8n Cloud) | Drag-and-drop node AI Agent / Vector Store / Webhook; debug alur RAG kelihatan langsung di layar tiap node. |
| **Vector Database** | **Supabase** (Postgres + `pgvector` gratis) *atau* **Docker `pgvector/pgvector:pg16`** | Integrasi native dengan node `Postgres PGVector Store` di `n8n`, nol setup server tambahan jika pakai Supabase. |
| **LLM & Embedding** | **Gemini API / OpenAI API** *(atau **Ollama** jika demo full offline)* | Tinggal pasang 1 API Key di Credentials `n8n` (contoh: `text-embedding-004` / `text-embedding-3-small` + `gemini-2.5-flash` / `gpt-4o-mini` yang cepat & hemat). |
| **Frontend Prompt UI** | **Vite + React + TypeScript + Tailwind CSS** | Scaffold 1 menit, super cocok untuk vibe coding UI chat/playground yang estetik & responsif. |
| **Komunikasi UI ↔ n8n** | **Vite Server Proxy** (`/api/rag` → URL Webhook `n8n`) | Menghindari error CORS saat demo dan tidak perlu membangun backend Express/Fastify terpisah dulu. |

---

## 4. Kontrak JSON (Frontend ↔ `n8n WF-2`)

Kunci 1 kontrak ini sebelum mulai ngoding agar pembuat `n8n` dan pembuat UI bisa langsung jalan paralel:

### Request (`POST /api/rag` → `n8n Webhook`)
```json
{
  "session_id": "demo-001",
  "prompt": "TNI AL butuh sistem patroli maritim udara-laut dengan UAV jarak 150 km dan datalink nasional anti-embargo. Apa rekomendasi PT Len dan apa saja gap speknya?"
}
```

### Response (`200 OK` dari `n8n`)
```json
{
  "summary": "Untuk kebutuhan patroli maritim udara-laut terintegrasi, kombinasi solusi PT Len yang paling sesuai adalah AXYS-MS, DID 3.11, Link ID, dan AXYS-ISR.",
  "recommended_products": [
    {
      "name": "DID 3.11",
      "role": "UAV kelas taktis untuk patroli jarak jauh (LOS 150 km, endurance 16 jam)",
      "fit_status": "MATCH"
    },
    {
      "name": "Link ID",
      "role": "Tactical Data Link nasional bebas embargo (LOS/ELOS/BLOS)",
      "fit_status": "MATCH"
    },
    {
      "name": "AXYS-MS",
      "role": "Mission System untuk Maritime Patrol Aircraft (MPA)",
      "fit_status": "PARTIAL"
    }
  ],
  "technical_gaps": [
    "Spesifikasi angka daya, dimensi, dan bobot AXYS-MS serta Link ID tidak tercantum di brosur dan memerlukan konfirmasi Product Owner (PO)."
  ],
  "citations": [
    {
      "source_file": "Brosur PT Len Industri (2).pdf",
      "page": "7-8",
      "product": "DID 3.11",
      "quote": "LOS Data Link Range: 150 km (93.2 miles), Endurance: Up to 16 hours"
    },
    {
      "source_file": "TDL Eng Ver_update.pdf",
      "page": "1",
      "product": "Link ID",
      "quote": "Multi-Mode Communication: LOS, ELOS, BLOS; Sovereign National TDL"
    }
  ]
}
```

---

## 5. Flow Kerja Tim (Step-by-Step 1–2 Hari Jadi!)

```mermaid
flowchart LR
    S1["STEP 1 (1-2 Jam)\nSetup n8n + Supabase/pgvector\n& Buat Tabel Vector"] --> S2["STEP 2 (2 Jam)\nWF-1: Ingest data_clean/\n& Tes Query di n8n"]
    S2 --> S3["STEP 3 (2 Jam)\nWF-2: Webhook RAG Prompt\n+ Strict Citation JSON"]
    S1 --> S4["STEP 4 (3-4 Jam, Paralel)\nVibe Coding UI Playground\nVite + Tailwind (Pakai Mock)"]
    S3 --> S5["STEP 5 (1-2 Jam)\nSambung UI ke Webhook n8n\n& Gladi 4 Skenario Demo"]
    S4 --> S5
```

### Step 1 — Setup Infra Kilat (1–2 Jam)
1. Pilih salah satu:
   - **Cara Paling Cepat:** Buat 1 project gratis di **Supabase**, aktifkan extension `vector` (`CREATE EXTENSION IF NOT EXISTS vector;`), lalu jalankan `n8n` lokal via `npx n8n` atau Docker.
   - **Cara 100% Lokal:** Jalankan 1 file `docker-compose.yml` berisi `pgvector/pgvector:pg16` + `n8nio/n8n` dengan volume folder `./data_clean:/data/data_clean`.
2. Masukkan API Key Embedding & LLM ke menu **Credentials** di `n8n`.

### Step 2 — Bangun `WF-1`: Training Bahan (`data_clean/` → Vector Store) (2 Jam)
1. Buat workflow baru **`WF-1-Train-Data-Clean`** di `n8n`:
   - `Manual Trigger`
   - `Read/Write Files from Disk` → baca `/data/data_clean/*.txt` (bisa semua 8 file sekaligus)
   - `Extract from File` → operasi `Extract from Text File` (`utf8`)
   - `Code` Node (JavaScript) → pecah teks dengan `text.split('--- PRODUCT BOUNDARY ---')`, ekstrak baris `Product:`, `Aliases:`, `Source:` menjadi objek metadata tiap potongan.
   - `Recursive Character Text Splitter` → `Chunk Size: 1200`, `Overlap: 180`.
   - `Postgres PGVector Store` (Insert) + `Embeddings` node.
2. Klik **Execute Workflow**, lalu pastikan baris di tabel vektor terisi (~40–70 chunks bersih untuk seluruh 17 produk).

### Step 3 — Bangun `WF-2`: RAG Prompt Engine (`Webhook` → `JSON`) (2 Jam)
1. Buat workflow baru **`WF-2-PRISM-RAG-Demo`**:
   - `Webhook` (`POST`, path: `prism-demo-chat`, Response Mode: `Using 'Respond to Webhook' Node`)
   - `AI Agent` / `Question and Answer Chain` terhubung ke:
     - **Chat Model** (mis. `gemini-2.5-flash` / `gpt-4o-mini`, temperature `0.1` agar faktual & konsisten)
     - **Vector Store Retriever** (`Postgres PGVector Store`, `Top K: 8`)
     - **Structured Output Parser** (sesuai Kontrak JSON di Bagian 4)
   - Opsional: Node `Postgres Insert` ke tabel `demo_prompt_logs` untuk menyimpan riwayat demo.
   - `Respond to Webhook` → kirim JSON hasil akhir.
2. **Copy-Paste System Prompt untuk Node LLM `WF-2`:**
   > Kamu adalah PRISM AI, asisten presales & product matching untuk PT Len Industri (DEFEND ID).
   > Jawab pertanyaan atau analisis MoM pengguna HANYA berdasarkan konteks dokumen katalog yang diberikan.
   > ATURAN KETAT:
   > 1. Dilarang mengarang angka teknis (daya, bobot, jarak, dimensi, harga). Jika spek tidak ada di konteks atau tertulis `NOT SPECIFIED IN BROCHURE`, masukkan ke `technical_gaps` dan beri status `PARTIAL` atau `GAP`.
   > 2. Pahami alias produk: `MANDHALA (MK2)` = `AXYS-CMS` = `MANDHALA-NG`; `CENTRINAV` = `NDDU`; `OMNICOM-NV` = `OMNICORE-NV`; `Link ID` = `TDL`.
   > 3. Setiap produk yang direkomendasikan WAJIB disertai kutipan dan sitasi (`source_file`, `page`) sesuai metadata konteks.
   > 4. Jika skenario membutuhkan integrasi beberapa sistem (mis. kapal + UAV + datalink + C2), rekomendasikan sebagai paket kombinasi.
   > 5. Jawab dalam Bahasa Indonesia yang profesional, ringkas, dan kembalikan JSON valid sesuai schema.

### Step 4 — Vibe Coding UI Prompt Playground (`Vite + Tailwind`) (3–4 Jam, Bisa Paralel!)
1. Scaffold project: `npm create vite@latest frontend -- --template react-ts` + install `tailwindcss` + `lucide-react`.
2. Pasang proxy di `vite.config.ts` agar `/api/rag` meneruskan ke URL webhook `n8n` tanpa masalah CORS.
3. **Copy-Paste Prompt Vibe Coding untuk Membuat UI:**
   > Buatkan 1 halaman aplikasi web "PRISM AI — Demo Prompt Playground" menggunakan Vite, React, TypeScript, dan Tailwind CSS (gaya modern dark-slate/navy defense-tech yang bersih).
   > Fitur halaman:
   > - Sidebar kiri: Judul "PRISM AI Demo", daftar **4 Preset Prompt Demo** siap klik, dan daftar riwayat prompt sesi (simpan di `localStorage`) + tombol Clear History.
   > - Area utama: Chat/Result feed yang merender response JSON dari `POST /api/rag` menjadi kartu rapi: (1) Ringkasan Solusi, (2) Kartu Produk Rekomendasi dengan badge warna (`MATCH` hijau, `PARTIAL` kuning, `GAP` merah), (3) Kotak Peringatan Technical Gaps (jika ada), dan (4) Daftar Sitasi Sumber (`source_file` + `page` + kutipan bukti).
   > - Bar input bawah: Textarea auto-expand untuk mengetik prompt/paste MoM + tombol Kirim + loading spinner informatif ("Mencari di Katalog PT Len & Memverifikasi Sitasi...").
   > - Sediakan toggle `MOCK_MODE` di file `src/api.ts` agar UI bisa langsung dicoba sebelum webhook `n8n` aktif.

### Step 5 — Integrasi & Gladi 4 Skenario Demo (1–2 Jam)
Matikan `MOCK_MODE`, sambungkan ke webhook `WF-2`, lalu uji 4 prompt andalan ini untuk memukau audiens:
1. **Uji Spek Akurat + Alias:** *"Berapa konsumsi daya dan berat Combat Management System AXYS-CMS / Mandhala?"* → Harus menjawab `1800 Watt`, `±150 kg`, `953 x 833 x 1496 mm`, sitasi `CMS Eng Ver.pdf Hal. 1`.
2. **Uji Kombinasi Multi-Produk:** *"TNI AL butuh sistem patroli maritim dengan pesawat MPA, UAV jarak 150 km, dan datalink nasional anti-embargo."* → Harus merekomendasikan **`AXYS-MS` + `DID 3.11` + `Link ID` + `AXYS-ISR`**.
3. **Uji Kejujuran Anti-Halusinasi (Gap):** *"Berapa konsumsi listrik dan dimensi perangkat OMNICOM-GB dan AXYS-ISR?"* → Harus jujur melaporkan **tidak tercantum di brosur (`Technical Gap`)**, bukan mengarang angka!
4. **Uji Sektor Sipil & Di Luar Portofolio:** *"Pemda butuh manajemen armada bus listrik cashless + sistem laser anti-drone 50 kW."* → Harus merekomendasikan **`XMover`** (AVL, AFC, PIS) untuk bus, dan jujur menyatakan laser anti-drone 50 kW **tidak tersedia di katalog**.
