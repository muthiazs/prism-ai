# Playbook & Flow Pengerjaan MVP PRISM AI (Mode Vibe Coding Cepat)

**Target:** MVP PRISM AI jalan *end-to-end* (Demo & Pilot Ready) dalam **5–6 Hari Kerja** (atau dikompres ke **3 Hari Sprint Intensif**)  
**Tech Stack:** `Vite + React/TypeScript + Tailwind CSS + shadcn/ui` (Frontend) + `Node.js Fastify` (Thin BFF) + `n8n RAG` + `PostgreSQL (pgvector)`  
**Aset yang Sudah Siap Dipakai:**
- Spesifikasi & Batasan Standar: [SRS_PRISM_AI_MVP.md](file:///d:/KERJA%20MUTHIA/PRISM/docs/SRS_PRISM_AI_MVP.md)
- Alur Bisnis: [Business_Flow_PRISM_AI_MVP.md](file:///d:/KERJA%20MUTHIA/PRISM/docs/Business_Flow_PRISM_AI_MVP.md)
- Data Brosur Bersih Siap Ingest `n8n`: Folder [data_clean/](file:///d:/KERJA%20MUTHIA/PRISM/data_clean/00_README_and_Alias_Registry.txt) (7 brosur + 1 alias registry)

---

## 1. Aturan Emas Vibe Coding untuk Tim (Anti-Boncos & Anti-Bentrok)

Vibe coding sering gagal di tengah jalan bukan karena AI-nya lambat, melainkan karena tim langsung coding UI sebelum **kontrak data** jelas. Ikuti 4 aturan ini:

1. **Contract-First (Kunci JSON di Jam Pertama):** Sepakati struktur JSON input/output antara Frontend ↔ Thin BFF ↔ `n8n` terlebih dahulu. Setelah itu, Frontend bisa langsung jalan memakai *mock JSON* sementara tim `n8n` merakit RAG.
2. **Vertical Slice, Bukan Horizontal:** Jangan bikin 10 halaman kosong sekaligus. Pastikan **1 alur penuh** (*Paste MoM → RAG n8n → Fit-Gap + Sitasi → PO Approve → Export `.pptx` 6 slide*) bekerja ujung-ke-ujung paling lambat di Hari ke-3.
3. **Pakai Shortcut Legal untuk Standar Berat:**
   - **WCAG 2.2 & WAI-ARIA:** Gunakan **`shadcn/ui` (Radix UI + Tailwind)** → aksesibilitas keyboard, `aria-*`, dialog focus-trap sudah beres otomatis tanpa ngoding manual.
   - **Export PPTX:** Gunakan library **`pptxgenjs`** di Frontend/BFF dari JSON hasil `n8n` → lebih cepat dan stabil daripada merender PPTX di dalam `n8n`.
   - **OCR Brosur:** Langsung ingest folder `data_clean/*.txt` untuk MVP! Fitur upload PDF baru cukup pakai text extractor sederhana + form edit teks/tacit notes PO.
4. **Jangan Pernah Bocorkan Kunci/Webhook di Frontend:** Sekalipun vibe coding cepat, **jangan pernah** menaruh API Key LLM atau URL webhook `n8n` langsung di `.env` Vite (`VITE_*`). Semua request lewat **Thin BFF** (~150 baris kode saja).

---

## 2. Peta Alur Pengerjaan Paralel (End-to-End Flow)

```mermaid
flowchart LR
    F0["FASE 0 (2 Jam)\nSetup Infra, DB 5 Tabel\n& Kunci Kontrak JSON"] --> T1
    F0 --> T2
    F0 --> T3

    subgraph PARALEL["Eksekusi Paralel (Hari 1 - Hari 4)"]
        T1["TRACK A: n8n RAG\nWF-01 Ingest data_clean\nWF-02 RAG Fit-Gap\nWF-03 Deck 6 Slide"]
        T2["TRACK B: Thin BFF\nAuth JWT (Marketing/PO)\nProxy ke n8n + Audit Log\nCRUD Proyek & Gap Log"]
        T3["TRACK C: Frontend Vite\nLayar 1: Knowledge Base\nLayar 2: Intake MoM\nLayar 3: Fit-Gap & PO\nLayar 4: Deck + PPTX"]
    end

    T1 --> F4["FASE 4 (Hari 5)\nIntegrasi Penuh\nEnd-to-End (Hapus Mock)"]
    T2 --> F4
    T3 --> F4

    F4 --> F5["FASE 5 (Hari 6)\nHardening Kilat\n(Security, WCAG, 3 Demo Case)"]
```

### Pembagian Peran Tim
- **Tim 2 Orang:** Orang 1 pegang **Track A (`n8n` + DB/BFF)**, Orang 2 pegang **Track C (`Vite + Tailwind` UI + PPTX)**.
- **Tim 3 Orang (Ideal):** Orang 1 **Track A (`n8n` RAG & Prompt Engineering)**, Orang 2 **Track B (Thin BFF + PostgreSQL)**, Orang 3 **Track C (Frontend `Vite + Tailwind`)**.

---

## 3. Step-by-Step Pengerjaan MVP

### FASE 0 — Fondasi & Kunci Kontrak (2 Jam)
**Tujuan:** Semua anggota tim punya lingkungan jalan dan kontrak JSON yang sama.

1. **Buat Struktur Monorepo:**
   ```text
   PRISM/
   ├── data_clean/          <-- Sudah siap (8 file .txt)
   ├── docker-compose.yml   <-- PostgreSQL (pgvector) + n8n
   ├── bff/                 <-- Node.js + Fastify + TypeScript
   ├── frontend/            <-- Vite + React + TS + Tailwind + shadcn/ui
   └── n8n-workflows/       <-- Export JSON backup workflow n8n
   ```
2. **Jalankan Database + `n8n` Lokal/VPS:** Pakai `pgvector/pgvector:pg16` + `n8nio/n8n` via Docker Compose (atau pakai Supabase gratis/self-hosted yang sudah built-in `pgvector`).
3. **Buat 5 Tabel Inti Saja di PostgreSQL:**
   - `users` (`id`, `email`, `password_hash`, `role` [`marketing` | `po` | `admin`])
   - `products` (`id`, `canonical_name`, `aliases_json`, `category`, `specs_json`, `tacit_notes`, `status` [`draft` | `verified`], `source_file`, `source_sha256`)
   - `projects` (`id`, `title`, `customer_name`, `mission_tags_json`, `mom_text`, `status` [`draft` | `analyzed` | `pending_po` | `po_verified` | `not_suitable`], `created_by`)
   - `analyses` (`id`, `project_id`, `requirements_json`, `fit_matrix_json`, `overall_fit_score`, `topology_mermaid`, `po_notes`, `po_decision`, `deck_json`)
   - `unmet_demand_logs` & `audit_logs` (tabel append-only sederhana untuk gap teknis & jejak aksi user)
4. **Kunci Kontrak JSON Utama (`POST /api/projects/:id/analyze`):**
   ```json
   {
     "overall_fit_score": 82,
     "recommended_bundle": ["AXYS-MS", "Link ID", "DID 3.11"],
     "requirements_matrix": [
       {
         "req_id": "REQ-01",
         "requirement_text": "Surveillance maritim jarak jauh hingga 150 km",
         "matched_product": "DID 3.11",
         "status": "MATCH",
         "fit_score": 95,
         "evidence_quote": "LOS Data Link Range: 150 km (93.2 miles), Endurance: Up to 16 hours",
         "citation": {
           "source_file": "Brosur PT Len Industri (2).pdf",
           "page": "7-8",
           "chunk_id": "DOC-007-DID311"
         },
         "technical_gap": null
       },
       {
         "req_id": "REQ-02",
         "requirement_text": "Integrasi konsol misi MPA dengan daya maksimal 500W",
         "matched_product": "AXYS-MS",
         "status": "GAP",
         "fit_score": 40,
         "evidence_quote": "NOT SPECIFIED IN BROCHURE - REQUIRES PO TACIT KNOWLEDGE",
         "citation": {
           "source_file": "AXYS-MS CTDLS Eng Ver.pdf",
           "page": "1",
           "chunk_id": "DOC-002-AXYSMS"
         },
         "technical_gap": "Angka konsumsi daya AXYS-MS tidak tercantum di brosur; butuh konfirmasi PO."
       }
     ],
     "topology_mermaid": "flowchart LR\n  UAV[DID 3.11] -->|Link ID| MPA[AXYS-MS]\n  MPA -->|Satcom/TDL| C2[AXYS-ISR]",
     "unmet_demands": [
       "Spesifikasi daya (Watt) konsol AXYS-MS belum tersedia di katalog"
     ]
   }
   ```
- **Definition of Done (DoD):** `docker compose up` hijau, 5 tabel terbuat, kontrak JSON disepakati tim.

---

### FASE 1 — `n8n WF-01`: Ingest `data_clean/` ke Vector Store (Hari 1)
**Tujuan:** Seluruh 17 produk PT Len terindeks di `pgvector` lengkap dengan metadata sitasi dan bisa di-query akurat.

1. Buat workflow `n8n` bernama **`WF-01-Ingest-Data-Clean`**:
   - Trigger: Manual Trigger (untuk seed awal) + Webhook Trigger (untuk re-index saat PO update *tacit knowledge*).
   - Node `Read/Write Files from Disk`: baca `data_clean/*.txt`.
   - Node `Extract from File` (`Extract from Text File`, `utf8`).
   - Node `Code` (JS sederhana):
     - Split dokumen pada delimiter `--- PRODUCT BOUNDARY ---` (khusus file `07_Brosur...txt`).
     - Parse header metadata (`source_file`, `Product:`, `Aliases:`, `Page:`, `source_sha256`) menjadi JSON metadata per item.
   - Node `Recursive Character Text Splitter`:
     - `chunkSize`: `1200`, `chunkOverlap`: `180`
     - `separators`: `["=== PAGE ", "\n\n", "\n", " "]`
   - Node `Postgres PGVector Store` (Mode: Insert) + Embedding Model.
2. **Tes Cepat (Smoke Test di `n8n`):**
   - Query 1: *"Combat Management System untuk kapal perang, berapa watt dan beratnya?"* → Harus keluar `MANDHALA (MK2)` (`1800 Watt`, `±150 kg`, `CMS Eng Ver.pdf Hal 1`) + alias `AXYS-CMS`.
   - Query 2: *"Berapa daya konsumsi OMNICOM-GB?"* → Harus menjawab **"Tidak tercantum di brosur / butuh konfirmasi PO"**, BUKAN mengarang angka!
- **DoD:** Vector store berisi seluruh chunk 7 brosur, query alias & anti-halusinasi lulus.

---

### FASE 2 — `n8n WF-02` (RAG Analysis Engine) + Thin BFF (Hari 2)
**Tujuan:** Kirim teks MoM via API → kembali JSON matriks *Fit-Gap* + sitasi + Mermaid topologi.

1. Buat workflow `n8n` **`WF-02-PRISM-RAG-Match`**:
   - **Node 1 (`Webhook` POST):** Menerima `{ project_id, title, mission_tags, mom_text }` (lindungi dengan header `x-internal-secret` dari BFF).
   - **Node 2 (`LLM Chain - Requirement Extractor`):** Pecah `mom_text` menjadi daftar 3–8 kebutuhan atomik (`REQ-01`, `REQ-02`, ...). Output wajib JSON array.
   - **Node 3 (`Loop / Code + PGVector Retriever`):** Untuk tiap requirement (atau gabungan query + `mission_tags`), ambil top-6 sampai top-10 chunk relevan dari `pgvector` (pastikan metadata `source_file`, `page`, `canonical_product` ikut terbawa!).
   - **Node 4 (`LLM Chain - Fit-Gap & Citation Synthesizer`):**
     - System prompt ketat:
       - Hanya boleh memakai fakta dari `retrieved_chunks`.
       - Wajib mengisi `citation.source_file` dan `citation.page`.
       - Jika angka/spek tidak ada di chunk atau tertulis `NOT SPECIFIED IN BROCHURE`, wajib beri status `GAP` / `PARTIAL` dan tulis di `technical_gap`.
       - Wajib generate diagram topologi `mermaid` (`flowchart LR`) sederhana yang menghubungkan produk rekomendasi.
   - **Node 5 (`Respond to Webhook`):** Kembalikan JSON sesuai Kontrak Fase 0.
2. **Bangun Thin BFF (`bff/` — Fastify + TypeScript):**
   - `POST /api/auth/login` → JWT berisi `{ userId, role }` (seed 2 akun demo: `marketing@len.co.id` dan `po@len.co.id`).
   - Middleware `requireAuth` & `requireRole(['po', 'admin'])` untuk aksi sensitif (OWASP ASVS dasar).
   - `GET/POST /api/products` & `PATCH /api/products/:id/verify` (PO edit *tacit knowledge* → simpan DB → panggil webhook `WF-01` untuk upsert chunk *tacit knowledge*).
   - `POST /api/projects` & `POST /api/projects/:id/analyze` → simpan DB → panggil webhook `WF-02` → simpan hasil ke `analyses` & catat otomatis semua `technical_gap` ke `unmet_demand_logs` + `audit_logs`.
   - `PATCH /api/projects/:id/po-review` (khusus role `po`) → simpan catatan PO & ubah status ke `po_verified` / `not_suitable`.
- **DoD:** Tes via Postman/curl: login → buat proyek dengan MoM sampel → dapat JSON Fit-Gap bersitasi & tersimpan di Postgres.

---

### FASE 3 — Vibe Coding Frontend (`Vite + Tailwind + shadcn/ui`) (Hari 3–4)
**Tujuan:** Antarmuka bersih, responsif, aksesibel (WCAG 2.2 AA), dengan 4 halaman inti sesuai flow bisnis.

Bangun 4 layar utama saja (jangan melebar ke fitur Phase 2):
1. **Layar 1 — Login & Shell Navigasi RBAC:**
   - Sidebar minimalis: *Dashboard Proyek*, *Knowledge Base*, *Unmet Demand Log*.
   - Badge role aktif di pojok atas (`Marketing` vs `Product Owner`) agar mudah saat demo pindah peran.
2. **Layar 2 — Knowledge Base & PO Tacit Knowledge:**
   - Tabel/kartu 17 produk PT Len lengkap dengan badge status (`Verified` / `Draft`) dan indikator kelengkapan spek (*Lengkap* vs *Butuh Tacit Knowledge PO*).
   - Panel/modal detail produk: daftar alias, spek terstruktur, kotak input **PO Tacit Knowledge Notes**, dan tombol **"Verify & Re-Index"** (hanya aktif untuk role `PO`).
3. **Layar 3 — Project & MoM Intake:**
   - Form: Nama Proyek, Pelanggan (TNI AL/AU/AD/Sipil), Tag Misi (multi-select: *Maritime Surveillance*, *C4ISR*, *Naval Warfare*, *UAV*, *Tactical Comms*, *Fleet/Asset*), Textarea **Minutes of Meeting (MoM)**.
   - Banner peringatan privasi & tombol **"Mask PII Cepat"** (regex lokal untuk menyensor email/no HP sebelum dikirim ke backend — memenuhi ISO 27701!).
   - Tombol utama **"Analyze Solution with PRISM AI"** dengan *loading stepper* jelas (*Extracting Requirements → Matching Catalog → Verifying Citations*).
4. **Layar 4 — Analysis, Fit-Gap & PO Validation Studio (Bintang Demo!):**
   - **Header Ringkasan:** Overall Fit Score, Rekomendasi Paket Produk (*Bundle Chips*), dan badge status validasi (`DRAFT` kuning vs `PO VERIFIED` hijau).
   - **Tabel Matriks Kebutuhan vs Produk:** Kolom Kebutuhan, Produk Cocok, Status (`MATCH` / `PARTIAL` / `GAP`), Fit Score, **Badge Sitasi Klikable** (`CMS Eng Ver.pdf — Hal. 1` yang membuka popover kutipan aslinya), dan Catatan Gap.
   - **Diagram Topologi Solusi:** Render `topology_mermaid` menggunakan package `mermaid`.
   - **Panel Aksi PO (HITL):** Untuk Marketing tampil *read-only* + tombol *"Ajukan Review ke PO"*; untuk PO tampil input *Engineering Notes* + 3 tombol keputusan (`Approve / Verify`, `Request Revision`, `Mark Not Suitable` → masuk ke *Unmet Demand Log*).
- **DoD:** Seluruh 4 layar terhubung ke Thin BFF tanpa error konsol; perpindahan status `DRAFT` → `PO VERIFIED` bekerja mulus.

---

### FASE 4 — `n8n WF-03` & Defense Deck 6 Slide + Export `.pptx` (Hari 5)
**Tujuan:** Dari hasil analisis, generate draf 6 slide yang rapi, bisa diedit narasinya, lalu diekspor ke PowerPoint `.pptx` ber-watermark status validasi.

1. Buat workflow `n8n` **`WF-03-Deck-Generator`**:
   - Input: `project`, `analysis`, `po_notes`, `validation_status`.
   - LLM menyusun JSON **6 Slide Terstruktur** (terikat sitasi):
     1. *Cover & Executive Context* (Nama proyek, pelanggan, status validasi)
     2. *Customer Operational Challenges & Atomic Requirements*
     3. *Recommended PT Len Integrated Solution Bundle*
     4. *System Architecture & Multi-Domain Topology*
     5. *Requirement-to-Capability Fit Matrix (with Citations)*
     6. *Technical Gaps, Assumptions & Next Engineering Steps* (termasuk catatan PO)
2. **Layar Preview & Export di Frontend:**
   - Tampilkan 6 kartu slide yang bisa diedit teksnya secara inline oleh Marketing.
   - Tampilkan banner/watermark visual besar: **`DRAFT — NOT PO VERIFIED`** jika belum di-approve PO, atau **`PO VERIFIED`** jika sudah di-approve.
   - Tombol **"Export PowerPoint (.pptx)"** menggunakan library **`pptxgenjs`** di frontend yang langsung mencetak 6 slide rapi + watermark otomatis di tiap slide + footer sitasi dokumen!
- **DoD:** File `.pptx` terunduh, bisa dibuka normal di PowerPoint/Google Slides, dan watermark otomatis berubah sesuai status approval PO.

---

### FASE 5 — Hardening Kilat & Uji 3 Skenario Demo (Hari 6)
**Tujuan:** Pastikan MVP tidak memalukan saat demo & memenuhi garis besar standar SRS tanpa *over-engineering*.

1. **Checklist Keamanan & Kualitas Kilat (30 menit):**
   - [ ] Cek `frontend/.env` → **ZERO** API key LLM, **ZERO** URL/secret `n8n`.
   - [ ] Tes akses `PATCH /api/products/:id/verify` pakai token `Marketing` → harus ditolak `403 Forbidden`.
   - [ ] Jalankan **Chrome Lighthouse (Accessibility)** pada halaman utama → target skor **≥ 90** (WCAG 2.2 AA kontras & label form).
   - [ ] Tes navigasi tombol `Tab` & `Enter` di form MoM dan tombol aksi utama.
   - [ ] Cek tabel `audit_logs` & `unmet_demand_logs` → pastikan terisi otomatis.
2. **Siapkan 3 Skenario Demo (UAT Script) Menggunakan Data Asli PT Len:**
   - **Demo 1 (Multi-Product Defense Match):** MoM *"TNI AL butuh sistem patroli maritim udara-laut terintegrasi untuk deteksi kapal ilegal, datalink nasional anti-embargo, dan UAV jarak jauh 150 km"* → PRISM merekomendasikan **`AXYS-MS` + `Link ID` + `DID 3.11` + `AXYS-ISR`**, lengkap dengan sitasi halaman & menandai *gap* bahwa spek daya `AXYS-MS` butuh konfirmasi PO.
   - **Demo 2 (PO Tacit Knowledge Loop):** Login sebagai PO → buka produk `AXYS-ISR`, tambahkan *Tacit Note* teknis → klik **Verify & Re-index** → analisis ulang → *gap* berubah menjadi terjawab dengan sumber `PO Tacit Knowledge` → PO klik **Approve** → Export `.pptx` berubah dari watermark `DRAFT` menjadi `PO VERIFIED`.
   - **Demo 3 (Sektor Sipil + Unmet Demand):** MoM *"Pemda butuh sistem manajemen armada bus listrik cashless + sistem anti-drone laser 50 kW"* → PRISM mencocokkan **`XMover`** (AVL/AFC/PIS) untuk armada bus, dan jujur menandai *anti-drone laser 50 kW* sebagai **`GAP / NOT SUITABLE`** lalu otomatis mencatatnya ke **Unmet Demand Log**!

---

## 4. Prompt Vibe Coding Siap Pakai (Copy-Paste untuk Tim)

Gunakan prompt di bawah ini ke coding assistant masing-masing agar hasil kode antar anggota tim langsung cocok satu sama lain:

### Prompt 1 — Scaffold Thin BFF & PostgreSQL (`Track B`)
> Buatkan backend Thin BFF ringan menggunakan Node.js, TypeScript, Fastify, dan PostgreSQL (`pg`) di folder `bff/`. Buat file `schema.sql` dengan 6 tabel: `users`, `products`, `projects`, `analyses`, `unmet_demand_logs`, dan `audit_logs`. Implementasikan JWT auth dengan 2 role (`marketing`, `po`), middleware `requireAuth` dan `requireRole`, seed 2 user demo dan 17 produk PT Len dari folder `data_clean/`, serta endpoint:
> - `POST /api/auth/login`
> - `GET /api/products`, `PATCH /api/products/:id/tacit`, `PATCH /api/products/:id/verify` (khusus `po`)
> - `GET/POST /api/projects`, `POST /api/projects/:id/analyze` (forward ke `process.env.N8N_ANALYZE_WEBHOOK_URL` dengan header `x-internal-secret`, lalu simpan hasilnya ke `analyses` dan otomatis insert semua item `unmet_demands` ke `unmet_demand_logs`)
> - `PATCH /api/projects/:id/po-review` (khusus `po`)
> - `POST /api/projects/:id/deck` (forward ke `process.env.N8N_DECK_WEBHOOK_URL`)
> - `GET /api/unmet-demands` (dan export CSV)
> Gunakan Zod untuk validasi input dan catat setiap mutasi ke `audit_logs`.

### Prompt 2 — System Prompt Node LLM di `n8n WF-02` (`Track A`)
> Anda adalah PRISM AI, sistem presales engineering untuk PT Len Industri (DEFEND ID).
> Tugas Anda: Analisis daftar kebutuhan pelanggan berdasarkan HANYA potongan dokumen katalog (`retrieved_chunks`) yang diberikan.
> ATURAN WAJIB:
> 1. DILARANG mengarang angka spesifikasi (daya, bobot, jarak, dimensi, harga, sertifikasi). Jika informasi tidak ada di konteks atau tertulis `NOT SPECIFIED IN BROCHURE`, wajib tetapkan status `"GAP"` atau `"PARTIAL"` dan jelaskan di `technical_gap`.
> 2. Setiap klaim kecocokan WAJIB menyertakan `citation.source_file` dan `citation.page` persis sesuai metadata chunk.
> 3. Kenali alias produk secara akurat (`MANDHALA (MK2)` = `AXYS-CMS` = `MANDHALA-NG`; `CENTRINAV` = `NDDU`; `OMNICOM-NV` = `OMNICORE-NV`; `Link ID` = `TDL`).
> 4. Rekomendasikan kombinasi produk lintas sistem jika skenario misi membutuhkan integrasi.
> 5. Kembalikan HANYA JSON valid sesuai schema: `{ overall_fit_score, recommended_bundle, requirements_matrix, topology_mermaid, unmet_demands }`.

### Prompt 3 — Scaffold Frontend `Vite + Tailwind + shadcn/ui` (`Track C`)
> Buatkan aplikasi web MVP PRISM AI di folder `frontend/` menggunakan Vite, React, TypeScript, Tailwind CSS, dan `shadcn/ui` (prioritaskan kontras WCAG 2.2 AA, fokus keyboard jelas, dan label ARIA). Desain modern enterprise defense-tech (clean slate/navy dengan aksen biru & emerald/amber untuk status). Buat 4 halaman utama:
> 1. Login + role switcher info (`Marketing` vs `Product Owner`)
> 2. Knowledge Base (daftar produk, filter status Verified/Draft, drawer detail produk untuk edit PO Tacit Notes + tombol Verify & Re-Index khusus PO)
> 3. Project & MoM Intake (form proyek, tag misi, editor MoM, tombol regex Mask PII lokal, loading stepper saat analisis)
> 4. Fit-Gap Studio & Deck Preview (tampilkan Fit Score, tabel matriks kebutuhan dengan badge sitasi yang bisa diklik untuk melihat bukti teks asli, render diagram `mermaid`, panel PO Review Approval, dan tab Preview 6 Slide + tombol Export `.pptx` menggunakan `pptxgenjs` dengan watermark otomatis `DRAFT - NOT PO VERIFIED` atau `PO VERIFIED`).
> Sediakan mode `USE_MOCK_API` di `src/lib/api.ts` agar UI bisa langsung dites sambil menunggu BFF & n8n siap.
