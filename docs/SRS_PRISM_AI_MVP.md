# Software Requirements Specification (SRS) — PRISM AI (MVP)

**Dokumen:** Software Requirements Specification (SRS) — Minimum Viable Product (Release 1.0)  
**Nama Sistem:** **PRISM** (*Product Recommendation & Intelligence for Solution Matching*)  
**Organisasi Target:** PT Len Industri (Persero) — Divisi Marketing & Product Owner (PO)  
**Sumber Referensi Utama:** [PRISM AI X Proposal.pptx](file:///d:/KERJA%20MUTHIA/PRISM/Source/PRISM%20AI%20X%20Proposal.pptx) & Katalog Produk Sampel PT Len Industri ([Katalog Produk](file:///d:/KERJA%20MUTHIA/PRISM/Source/Katalog%20Produk))  
**Tech Stack Utama:** `n8n RAG` (AI Orchestration & Retrieval Pipeline), `Vite + Tailwind CSS` (Frontend Web App)  
**Standar Acuan:** ISO 9241-125, ISO 9241-11, ISO 9241-210, ISO/IEC 27001, OWASP ASVS, ISO/IEC 27701, ISO 8000, WCAG 2.2, WAI-ARIA, ISO/IEC 25010, ISO/IEC 12207, ISO/IEC 20000-1, NIST SSDF  
**Versi:** 1.0 (MVP Baseline)  
**Tanggal:** 11 Desember 2026

---

## 1. Pendahuluan & Analisis Konteks Bisnis

### 1.1 Tujuan Dokumen
Dokumen SRS ini mendefinisikan kebutuhan fungsional (*Functional Requirements*) dan non-fungsional (*Non-Functional Requirements*) secara terukur untuk pengembangan **Minimum Viable Product (MVP)** sistem **PRISM AI**. Spesifikasi ini dirancang mengacu pada struktur ISO/IEC/IEEE 29148 dan diikat secara eksplisit pada seluruh standar mutu, keamanan, tata kelola data, aksesibilitas, rekayasa perangkat lunak, serta DevOps yang ditetapkan.

### 1.2 Akar Masalah & Bukti Empiris dari Katalog Produk
Berdasarkan analisis proposal PRISM AI dan pemeriksaan langsung terhadap 7 dokumen katalog sampel PT Len Industri (`AXYS-ISR`, `AXYS-MS CTDLS`, `Brosur PT Len Industri`, `CMS`, `NDDU`, `OMNICOM-GB`, `TDL / Link ID`), ditemukan akar masalah spesifik yang **harus** dijawab oleh desain MVP:

| Pihak | Permasalahan Operasional | Temuan Empiris pada Katalog Sampel PT Len | Implikasi pada Desain MVP |
| :--- | :--- | :--- | :--- |
| **Marketing** | Kebutuhan rapat pelanggan bersifat operasional (*"maritime border surveillance"*), sedangkan brosur berisi spesifikasi teknis/fitur. | Brosur seperti `TDL Eng Ver_update.pdf` (*Link ID*) menjabarkan protokol (PLI, OTHT, ARQ, LOS/ELOS/BLOS), bukan langsung skenario misi. | Diperlukan ekstraksi kebutuhan atomik dari MoM + *semantic matching* berbasis RAG yang menjembatani bahasa operasional ke kapabilitas produk. |
| **Marketing** | Solusi sering membutuhkan kombinasi lintas produk (*e.g.* CMS + Link ID + Sensor/UAV) dan peluang varian/sektor sipil sering terlewat. | Diagram arsitektur di `TDL` dan `AXYS-ISR` menunjukkan integrasi multi-platform (MPA, UAV, Surface Ship, Submarine, C2), namun tidak terindeks sebagai relasi terstruktur. | Diperlukan *Product Relationship / Compatibility Graph* sederhana pada metadata *Product Card* serta rekomendasi kombinasi paket solusi. |
| **Marketing** | Risiko *over-promising* kontrak dan pembuatan dek presentasi manual dari nol sehingga kualitas tidak konsisten. | Jawaban optimistis tanpa sitasi halaman sulit diaudit saat evaluasi teknis/kontrak. | Setiap klaim rekomendasi wajib memiliki **sitasi sumber & halaman** (*mandatory citation grounding*) + gerbang validasi PO sebelum status *Verified*. |
| **Product Owner (PO)** | Jadwal PO padat namun terus menerima pertanyaan berulang (*"apakah bisa dipasang di platform X?"*). | PO menjadi *single point of bottleneck* konsultasi presales. | Self-service awal untuk Marketing berbasis *Verified Knowledge Base*, sehingga PO hanya melakukan *review* terarah pada hasil analisis & celah teknis. |
| **Product Owner (PO)** | Pengetahuan teknis tersimpan di kepala PO (*tacit knowledge*), karena banyak brosur minim angka spesifikasi. | Terbukti pada `AXYS-ISR English Ver.pdf` dan `OMNICOM-GB.pdf` yang hampir tidak memiliki angka teknis (jarak, daya, dimensi, bobot), berbeda dengan `CMS Eng Ver.pdf` (*Mandhala Mk2*: 1800W, ±150kg, 2K LCD). | Modul Knowledge Base wajib menyediakan input *PO Tacit Knowledge & Structured Spec Override* selain unggah PDF. |
| **PO & Data** | Inkonsistensi penamaan (*document drift*) dan kualitas PDF yang sulit di-OCR standar. | Terbukti: file `CMS Eng Ver.pdf` berjudul `MANDHALA (MK2)` (proposal mencatat drift `AXYS-CMS` vs `MANDHALA-NG`, `OMNICOM-NV` vs `OMNICORE-NV`); OCR standar pada judul bergaya di `AXYS-ISR` dan `OMNICOM-GB` menghasilkan teks rusak (`OOMMNNIICCOOMM--GGBB`). | Wajib ada **Canonical Product Registry & Alias Mapping** (ISO 8000) serta pipeline ingestion n8n dengan *Vision/OCR fallback* + verifikasi human-in-the-loop. |
| **Organisasi / R&D** | Jawaban *"tidak cocok / belum tersedia"* tidak pernah tercatat (*invisible demand*). | Tidak ada log kebutuhan pasar yang tidak terpenuhi oleh portofolio saat ini. | Wajib ada **Unmet Demand & Technical Gap Log** yang otomatis merekam gap dan status *Not Suitable*. |

### 1.3 Batasan Klasifikasi Data MVP
Mengingat PT Len Industri bergerak di sektor pertahanan dan strategis (*DEFEND ID*):
- **Klasifikasi yang Didukung pada MVP:** Dokumen berkategori **Publik/Katalog**, **Internal Perusahaan**, dan **Terbatas/Confidential Internal** (*non-classified / non-Top Secret*) yang diproses pada **Private Hosting / On-Premise / Private VPC**.
- **Larangan Eksplisit:** Data berkategori *Rahasia Negara / Sangat Rahasia* (doktrin operasional militer rahasia, kunci enkripsi riil) **tidak diperbolehkan** masuk ke sistem MVP sampai sertifikasi keamanan pertahanan terpisah (mis. audit BSSN) diselesaikan.

---

## 2. Ruang Lingkup MVP (MoSCoW Prioritization)

Untuk menjaga fokus *Minimum Viable Product* agar cepat divalidasi pada proyek nyata PT Len tanpa *over-engineering* (sesuai *Next Steps* pada Slide 10 Proposal), fitur dipisahkan secara tegas antara **MVP (Release 1.0)** dan **Post-MVP (Phase 2+)**:

| Kategori | Fitur / Kapabilitas | Status MVP | Rasional & Catatan Teknis |
| :--- | :--- | :---: | :--- |
| **Auth & Governance** | Login terautentikasi (SSO/OIDC atau Email+Password+MFA), RBAC (Marketing, PO, Admin), Audit Log | **Must Have** | Syarat mutlak ISO 27001 & OWASP ASVS L2 untuk melindungi data internal pertahanan. |
| **Modul 1: Knowledge Base & RAG Ingestion** | Upload brosur/datasheet (PDF/DOCX), ekstraksi otomatis via `n8n` (text + fallback OCR/Vision), *Structured Product Card*, *Alias Registry*, input *tacit knowledge* PO, status validasi PO (*Draft → Verified*), re-indexing queue | **Must Have** | Fondasi kualitas data (ISO 8000) dan akurasi RAG. *Catatan: Istilah "Pelatihan AI Vektor" di mockup diluruskan menjadi **Vector Indexing & RAG Grounding** (bukan fine-tuning bobot model).* |
| **Modul 2: Project & MoM Intake** | Form metadata proyek, tag klasifikasi operasional (Platform, Lingkungan, Misi), editor teks MoM, lampiran ToR/RFQ (PDF/DOCX), peringatan/masking PII | **Must Have** | Standarisasi input kebutuhan dari rapat agar siap disintesis oleh `n8n RAG`. |
| **Modul 3: Analysis & Validation Studio** | Ekstraksi kebutuhan atomik, *Hybrid RAG Matching*, Matriks Kebutuhan vs Produk, **Fit Score transparan**, **Mandatory Page Citations**, deteksi *Technical Gap*, rekomendasi kombinasi produk & diagram topologi sistem, *HITL PO Notes & Approval* | **Must Have** | Nilai bisnis inti PRISM: mengurangi konsultasi berulang & mencegah *over-promising*. |
| **Modul 4: Defense Deck Generator (MVP)** | Generasi otomatis draf 6 slide terstruktur, pratinjau slide, revisi narasi berbasis RAG terikat sitasi, watermark otomatis (`DRAFT` vs `PO VERIFIED`), ekspor `.pptx` & `.pdf` | **Must Have** | Memenuhi alur 5 langkah proposal (*Collect → Extract → Match → Score → Generate*) dengan kualitas dek yang konsisten. |
| **Modul 5: Manajemen Proyek & Demand Log** | Daftar proyek & pelacakan status workflow, **Unmet Demand Log** (kebutuhan *gap* / *Not Suitable*) + ekspor CSV | **Should Have** | Menjawab langsung masalah *"No view of demand"* pada Slide 4 dengan usaha pengembangan minimal. |
| **Analitik & Kontrol Tambahan** | Pencarian cepat katalog (*semantic & keyword search*) pada topbar, riwayat versi proposal (*version log*) | **Should Have** | Mempercepat akses informasi katalog tanpa harus membuat proyek baru. |
| **Integrasi Eksternal** | Push otomatis ke CRM Sales eksternal, integrasi ERP/BoM & kalkulator harga kontrak otomatis (mis. estimasi nilai Rp 48,5M) | **Won't Have (Phase 2)** | Risiko *over-promising* komersial tinggi sebelum akurasi rekomendasi teknis terbukti di proyek nyata. |
| **Kriptografi & Input Lanjut** | Tanda tangan digital kriptografis tersertifikasi BSrE/Sandi Negara, input suara (*voice-to-text*) revisi slide | **Won't Have (Phase 2)** | MVP cukup menggunakan *authenticated PO sign-off* + checksum integritas SHA-256 pada audit log. |
| **Skala Multi-Entitas** | Multi-tenant holding DEFEND ID & *fine-tuning* LLM lokal secara berkala | **Won't Have (Phase 2)** | MVP fokus memvalidasi alur kerja PT Len Industri terlebih dahulu. |

---

## 3. Stakeholder, Persona & Matriks RBAC

### 3.1 Persona Pengguna (ISO 9241-210 Context of Use)
1. **Marketing / Presales Engineer (Pengguna Utama)**  
   - *Konteks:* Sering pulang dari rapat pelanggan (TNI AL/AD/AU, Kemhan, atau sektor sipil) dengan MoM tidak terstruktur dan tenggat waktu presentasi ketat.  
   - *Kebutuhan:* Cepat menerjemahkan kebutuhan operasional ke kombinasi produk PT Len yang akurat tanpa berisiko salah janji, dan menghasilkan draf dek presentasi yang rapi.
2. **Product Owner / Lead Technical Specialist (Validator & Pemilik Data)**  
   - *Konteks:* Jadwal padat mengawal pengembangan produk; lelah menjawab pertanyaan berulang yang sebenarnya ada di dokumen atau pengetahuan dasar produk.  
   - *Kebutuhan:* Mengelola katalog & *tacit knowledge* sekali di satu tempat, lalu memvalidasi analisis AI dengan cepat secara terfokus pada *gap* dan pengecualian teknis.
3. **System / AI Administrator (Pengelola Operasional & Tata Kelola)**  
   - *Konteks:* Tim IT/AI PT Len yang menjaga ketersediaan n8n, keamanan data, manajemen user/RBAC, serta memantau kualitas indeks vektor dan log audit.

### 3.2 Matriks Kontrol Akses (RBAC — ISO 27001 & OWASP ASVS V4)

| Kapabilitas / Sumber Daya | Marketing | Product Owner (PO) | Admin Sistem |
| :--- | :---: | :---: | :---: |
| Melihat Katalog Produk *Verified* & Dokumen Sumber | Read | Read | Read |
| Mengunggah / Mengedit Produk & *Tacit Knowledge* | — | Create / Update (Produk miliknya) | Full CRUD |
| Memverifikasi & Memublikasikan *Product Card* (`Verified`) | — | Approve (Produk miliknya) | Override (tercatat di Audit Log) |
| Mengelola *Alias Registry* & Memicu *Re-indexing* | — | Propose / Trigger | Full Manage |
| Membuat & Mengedit Intake Proyek / MoM | Create / Update (Proyek miliknya) | Read (Proyek relevan) | Full Read / Manage |
| Menjalankan Analisis RAG & Melihat Fit-Gap Studio | Execute / Read | Execute / Read | Read |
| Memberi *PO Validation Notes* & Status *Sign-Off* | Read | Create / Approve / Reject | Read |
| Generate, Revisi & Export Dek (`DRAFT` / `PO VERIFIED`) | Generate / Revise / Export | Review / Export | Read |
| Melihat & Mengekspor *Unmet Demand Log* | Read (Ringkasan) | Read / Export | Read / Export |
| Manajemen User, RBAC, Retensi Data & Audit Log | — | — | Full Manage |

---

## 4. Arsitektur Sistem & Tech Stack

### 4.1 Keputusan Arsitektur Kritis (Tech Stack: `Vite + Tailwind` + `n8n RAG`)
Agar stack **`Vite + Tailwind`** dan **`n8n RAG`** memenuhi **OWASP ASVS Level 2**, **ISO/IEC 27001**, **ISO 8000**, dan **ISO/IEC 25010**, aplikasi frontend (SPA) **dilarang** berkomunikasi langsung ke webhook `n8n` atau menyimpan kredensial AI di sisi klien. Arsitektur MVP menerapkan pola **Thin BFF (Backend-for-Frontend) / API Gateway** di jaringan privat:

```mermaid
flowchart LR
    subgraph Client["Frontend Presentation Layer (Browser)"]
        UI["PRISM Web App\nVite + React/TS + Tailwind CSS\nWCAG 2.2 AA & WAI-ARIA"]
    end

    subgraph Edge["Security Edge (Private Network)"]
        Proxy["Reverse Proxy / WAF\nTLS 1.3, CSP, HSTS, Rate Limit"]
    end

    subgraph Core["Application & Auth Layer"]
        BFF["Thin BFF / API Gateway\nNode.js (Fastify/TS)\nOIDC/JWT Auth, RBAC, Validation, Audit Log"]
        IdP["Identity Provider\nSSO / OIDC + MFA"]
    end

    subgraph Orchestration["AI & RAG Orchestration Layer"]
        N8N["n8n Self-Hosted (Queue Mode)\nWF-01 Ingestion | WF-02 RAG Match\nWF-03 Deck Gen | WF-04 Re-index"]
        Redis["Redis Queue\nAsync Job & Retry Buffer"]
        OCR["Document Parser & OCR/Vision\nPDF/DOCX Extraction"]
    end

    subgraph Data["Data & AI Layer (Private / On-Premise)"]
        PG["PostgreSQL + pgvector\nRelational Master Data, Alias Registry,\nAudit Logs & Vector Embeddings"]
        Obj["Private Object Storage (MinIO)\nAES-256 Encrypted PDF/DOCX/PPTX"]
        LLM["Private LLM & Embedding API\nZero-Data-Retention Endpoint"]
    end

    UI -->|"HTTPS / TLS 1.3"| Proxy
    Proxy --> BFF
    BFF <-->|"Auth & Token Verify"| IdP
    BFF <-->|"SQL / CRUD / Audit"| PG
    BFF <-->|"Signed Upload/Download"| Obj
    BFF -->|"Internal HMAC/JWT Webhook"| N8N
    N8N <--> Redis
    N8N --> OCR
    N8N <-->|"Read Source Docs"| Obj
    N8N <-->|"Upsert & Hybrid Search"| PG
    N8N <-->|"Embed & Synthesize"| LLM
    N8N -->|"Callback Status & Result"| BFF
```

### 4.2 Justifikasi Komponen Tech Stack
1. **Frontend (`Vite + TypeScript + React + Tailwind CSS`)**:
   - Build cepat, *code-splitting* optimal untuk memenuhi target performa ISO 25010.
   - Menggunakan *headless accessible UI primitives* (seperti Radix UI / Headless UI) + Tailwind CSS design tokens untuk kepatuhan ketat WCAG 2.2 AA, WAI-ARIA 1.2, dan ISO 9241-125.
   - Ekspor `.pptx` / `.pdf` dikendalikan dari *structured slide JSON* tervalidasi (via `pptxgenjs` atau layanan render server-side) dengan injeksi watermark status validasi otomatis.
2. **Thin BFF / API Gateway (`Node.js + Fastify + TypeScript`)**:
   - Menjadi *enforcement point* tunggal untuk autentikasi, RBAC, sanitasi file (MIME/magic-bytes), deteksi/redaksi PII, rate-limiting, dan logging audit (OWASP ASVS).
   - Menangani operasi CRUD cepat (p95 ≤ 500 ms) tanpa membebani `n8n`.
3. **Orkestrasi RAG (`n8n Self-Hosted — Queue Mode`)**:
   - Menjalankan alur orkestrasi dokumen dan AI secara modular (`WF-01` s.d. `WF-04`) yang dapat diaudit, di-*version control* sebagai JSON di Git, serta mendukung *retry* dan *Dead-Letter Queue (DLQ)*.
4. **Data & Vector Store (`PostgreSQL 16 + pgvector`)**:
   - Menyatukan *Master Data* produk (ISO 8000), *Alias Registry*, relasi proyek/MoM, catatan PO, *Unmet Demand Log*, *Audit Log*, dan *Vector Embeddings* dalam satu mesin transaksional ACID sehingga konsistensi data, *hybrid search* (BM25/tsvector + cosine similarity), backup, dan pemulihan bencana (ISO 20000-1) jauh lebih sederhana untuk MVP.
5. **Private Object Storage (`MinIO` / S3 On-Premise)** & **Private LLM/Embedding**:
   - Menjamin *data sovereignty* untuk dokumen pertahanan PT Len tanpa mengirim data ke layanan LLM publik yang melatih ulang model dari input pengguna.

---

## 5. Functional Requirements (FR) — MVP

### 5.1 Autentikasi, Otorisasi & Audit (`FR-AUTH`)
- **FR-AUTH-01 (Login & Session):** Sistem wajib menyediakan autentikasi berbasis SSO/OIDC internal PT Len (atau email+password dengan MFA) serta manajemen sesi aman (*idle timeout* 30 menit, *absolute timeout* 8 jam).
- **FR-AUTH-02 (Enforce RBAC):** Setiap endpoint API, halaman UI, dan trigger workflow `n8n` wajib memverifikasi peran pengguna (*Marketing*, *PO*, *Admin*) di sisi server.
- **FR-AUTH-03 (Immutable Audit Trail):** Sistem wajib mencatat log yang tidak dapat diubah oleh pengguna biasa untuk setiap aktivitas kritikal: login/logout, unggah/ubah/hapus dokumen, verifikasi produk, eksekusi analisis RAG, persetujuan/penolakan PO, serta ekspor proposal.

### 5.2 Modul 1 — Product Knowledge Base & Vector Indexing (`FR-KB`)
- **FR-KB-01 (Manajemen Product Card Terstruktur):** PO/Admin dapat membuat, mengubah, dan mengarsipkan *Product Card* yang mencakup: `canonical_name`, `product_code`, `aliases[]`, `category`, `domain_sectors[]` (Pertahanan Matra Darat/Laut/Udara & Sipil), `platforms[]`, `spec_version`, `tkdn_percentage` (opsional), `compliance_standards[]`, `compatible_product_ids[]`, dan ringkasan arsitektur.
- **FR-KB-02 (Canonical Alias Registry — Solusi Document Drift):** Sistem wajib mendukung pemetaan banyak alias ke satu produk kanonik (contoh: `MANDHALA (MK2)`, `AXYS-CMS`, `MANDHALA-NG` → satu entitas produk kanonik dengan catatan varian) sehingga pencarian dan RAG tidak terpecah akibat inkonsistensi nama lintas brosur.
- **FR-KB-03 (Unggah Dokumen & Input Tacit Knowledge):** PO/Admin dapat mengunggah dokumen teknis (PDF, DOCX; maks. 50 MB per file) **dan** memasukkan catatan *tacit knowledge* terstruktur (Markdown/parameter kunci seperti daya, bobot, batas platform, prasyarat instalasi) untuk melengkapi brosur yang minim angka.
- **FR-KB-04 (Pipeline Ingestion n8n dengan Fallback OCR/Vision):** Saat dokumen diunggah, `n8n WF-01` harus mengekstrak teks per halaman; jika kerapatan teks rendah atau terdeteksi artefak OCR/grafis (seperti judul bergaya pada `AXYS-ISR` atau diagram arsitektur di `TDL`), workflow otomatis menjalankan *OCR/Vision extraction*, membuat chunk ber-metadata (`document_id`, `version`, `page_number`, `section_title`, `sha256_checksum`), menghasilkan embedding, dan menyimpan ke `pgvector`.
- **FR-KB-05 (Gerbang Validasi PO & Re-indexing Queue):** Produk baru atau dokumen yang diperbarui berstatus `Draft / Pending PO Review` dan masuk ke *Re-indexing Queue*. **Hanya** produk/dokumen berstatus `Verified` yang dapat dijadikan sumber rekomendasi utama pada analisis proyek (kecuali pengguna secara eksplisit mengaktifkan mode *Include Unverified Draft* dengan label peringatan).
- **FR-KB-06 (Pencarian Katalog & Indikator Kelengkapan Data):** Sistem menyediakan pencarian katalog (filter kategori, matra/sektor, status verifikasi + *hybrid search*) serta menampilkan indikator *Data Completeness* (mis. peringatan otomatis jika field spesifikasi inti masih kosong).

### 5.3 Modul 2 — Project & User Needs Intake (`FR-INT`)
- **FR-INT-01 (Metadata & Klasifikasi Proyek):** Marketing dapat membuat proyek baru dengan mengisi Judul Proyek, Kode Proyek (otomatis `PRJ-YYYY-MM-XXX`), Pelanggan/Instansi, Tanggal Rapat, Tingkat Klasifikasi Data (*Public / Internal / Confidential-Internal*), serta tag kontekstual (*Platform Kendaraan*, *Lingkungan Operasi*, *Jenis Misi Taktis/Sipil*).
- **FR-INT-02 (Editor MoM & Lampiran Teknis):** Marketing dapat mengetik/menempelkan teks *Minutes of Meeting* (MoM) menggunakan editor terstruktur (Diskusi, Masalah Saat Ini, Mandat Teknis, Tindak Lanjut) serta mengunggah dokumen pendukung (ToR, RFQ, spesifikasi sensor eksisting dalam PDF/DOCX, maks. 25 MB/file).
- **FR-INT-03 (PII Pre-Check & Redaction — ISO 27701):** Sebelum teks MoM/lampiran dikirim ke pipeline `n8n RAG`, sistem wajib memindai potensi PII (nomor telepon, alamat email pribadi, NIK/NRP, nama personel) dan menawarkan opsi *masking/redaction* otomatis (mis. `[PERSONEL-1]`) disertai konfirmasi pengguna.
- **FR-INT-04 (Simpan Draf & Validasi Input):** Sistem wajib mendukung *auto-save* draf intake dan validasi field wajib sebelum memicu analisis RAG.

### 5.4 Modul 3 — RAG Analysis, Fit-Gap & PO Validation Studio (`FR-RAG` & `FR-PO`)
- **FR-RAG-01 (Ekstraksi Kebutuhan Atomik):** `n8n WF-02` harus memecah MoM dan lampiran menjadi daftar kebutuhan atomik terstruktur (`REQ-01`, `REQ-02`, ...) beserta kategorinya (*Fungsional*, *Interoperabilitas*, *Lingkungan/Ruggedization*, *Regulasi/TKDN*).
- **FR-RAG-02 (Hybrid Matching & Multi-Product Composition):** Untuk setiap kebutuhan atomik, pipeline RAG melakukan *hybrid retrieval* (vektor + kata kunci + ekspansi alias) terhadap *Verified Knowledge Base*, lalu mengusulkan satu atau kombinasi beberapa produk PT Len beserta peran masing-masing produk dalam solusi terpadu.
- **FR-RAG-03 (Mandatory Source Citations — Anti-Halusinasi):** Setiap sel kecocokan pada *Matriks Kebutuhan vs Produk* wajib menyertakan sitasi yang dapat diklik menuju sumber spesifik (`Nama Dokumen`, `Versi`, `Nomor Halaman` atau `PO Tacit Note ID`, dan *verbatim excerpt*). Jika tidak ada bukti pada basis pengetahuan, sistem **wajib** menandai status `Unverified / Gap` dan **dilarang** mengarang spesifikasi numerik.
- **FR-RAG-04 (Transparansi Fit Score & Deteksi Gap):** Sistem menghitung *Fit Score* (0–100%) berdasarkan rumus deterministik yang transparan (proporsi kebutuhan `Full Match = 1.0`, `Partial Match = 0.5`, `Gap = 0.0` berbobot prioritas kebutuhan) dan menampilkan rincian *Technical Gap* secara eksplisit (termasuk kebutuhan komponen tambahan/konverter protokol).
- **FR-RAG-05 (Rekomendasi Topologi Arsitektur Integrasi):** Sistem menghasilkan diagram alur integrasi antar produk terpilih (mis. *Sensor Eksisting → CMS Core → Link ID Bridge → Omnicom Gateway → Komando Pusat*) dalam format terstruktur yang dirender sebagai diagram interaktif di UI.
- **FR-PO-01 (Human-in-the-Loop PO Review & Notes):** PO dapat membuka proyek yang dianalisis, meninjau matriks & sitasi, menambahkan *PO Engineering Notes* (persyaratan integrasi, batasan teknis, penyesuaian varian), serta menetapkan keputusan per rekomendasi/proyek:
  - `Approved` (Disetujui)
  - `Approved with Notes` (Disetujui dengan Catatan Engineering)
  - `Revision Required` (Perlu Klarifikasi/Analisis Ulang)
  - `Not Suitable` (Produk PT Len Tidak Memenuhi)
- **FR-PO-02 (PO Sign-Off Integrity):** Saat PO menyetujui analisis, sistem merekam identitas PO, timestamp UTC, versi snapshot hasil analisis, dan hash SHA-256 sebagai bukti validasi internal (*non-repudiation* tingkat aplikasi). Jika analisis diubah setelah sign-off, status otomatis kembali ke `Modified — Re-Verification Needed`.

### 5.5 Modul 4 — Proposal & Slide Deck Generator (`FR-DECK`)
- **FR-DECK-01 (Generasi Otomatis Draf 6 Slide Standar):** Berdasarkan hasil analisis & catatan PO, `n8n WF-03` menghasilkan payload terstruktur untuk 6 slide standar korporat PT Len:
  1. *Ringkasan Eksekutif & Konteks Misi*
  2. *Pemetaan Kebutuhan & Tantangan Operasional*
  3. *Rekomendasi Paket Produk & Varian Terpilih*
  4. *Matriks Kecocokan (Fit-Gap) & Sitasi Dokumen*
  5. *Arsitektur Integrasi Sistem yang Diusulkan*
  6. *Catatan Validasi PO, Kesiapan Regulasi/TKDN & Tindak Lanjut*
- **FR-DECK-02 (Pratinjau & Revisi Narasi Berbasis Grounding):** Marketing dapat melihat pratinjau tiap slide (rasio 16:9) dan memberikan instruksi revisi narasi berbasis AI (mis. *"ringkas bahasa untuk audiens eksekutif"*, *"tekankan interoperabilitas Link ID"*). Sistem wajib mengunci fakta teknis pada hasil RAG & catatan PO agar revisi tidak menambah klaim spekulatif.
- **FR-DECK-03 (Kontrol Watermark & Ekspor PPTX/PDF):** Sistem menyediakan ekspor ke `.pptx` (editable) dan `.pdf` (executive read-only). Jika proyek belum disetujui PO, file ekspor wajib menyertakan banner/watermark otomatis **`DRAFT — BELUM DIVERIFIKASI PO`** pada setiap slide; jika sudah disetujui, tercetak metadata **`PO VERIFIED — [Nama PO] — [Tanggal]`**.

### 5.6 Modul 5 — Manajemen Proyek & Unmet Demand Log (`FR-LOG`)
- **FR-LOG-01 (Pelacakan Status Proyek):** Pengguna dapat melihat daftar proyek, memfilter berdasarkan status (`Draft`, `Analyzed`, `In PO Review`, `PO Verified`, `Not Suitable`, `Exported`), dan melihat riwayat versi proposal.
- **FR-LOG-02 (Unmet Demand & Gap Analytics Log):** Setiap kebutuhan yang berstatus `Gap` (tidak terpenuhi katalog) atau proyek yang ditandai `Not Suitable` oleh PO wajib tercatat otomatis pada *Unmet Demand Log* (mencatat kategori kebutuhan, domain/sektor, frekuensi kemunculan, dan catatan PO) serta dapat diekspor ke CSV sebagai masukan roadmap produk PT Len.

---

## 6. Non-Functional Requirements (NFR) & Batasan Standar

### 6.1 User Interface — ISO 9241-125 (*Visual Presentation of Information*)
| ID | Prinsip ISO 9241-125 | Persyaratan Spesifik pada PRISM (`Vite + Tailwind`) | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-UI-01** | *Visual Clarity & Conciseness* | Layout 3-panel (*Analysis Studio*) wajib menerapkan *progressive disclosure*: metrik utama (Fit Score, status validasi) tampil di atas lipatan (*above the fold*), sedangkan detail kutipan verbatim & catatan panjang dibuka via drawer/accordion agar tidak memicu *cognitive overload*. | Review desain & *heuristic evaluation* terhadap semua 5 modul. |
| **NFR-UI-02** | *Discriminability* | Status semantik (`Verified`, `Draft`, `Gap`, `Approved with Notes`, `Not Suitable`) **tidak boleh** dibedakan hanya dengan warna (merah/hijau); wajib dipasangkan dengan ikon berbeda dan label teks eksplisit. | Audit komponen Tailwind & simulasi *color-blindness* (Deuteranopia/Protanopia). |
| **NFR-UI-03** | *Legibility* | Ukuran huruf body minimal `14px` (`0.875rem`), line-height ≥ `1.5`, panjang baris teks naratif (MoM/Catatan PO) dibatasi `60–80 karakter` (`max-w-prose`), serta penggunaan `tabular-nums` untuk seluruh angka Fit Score, spesifikasi teknis, dan tanggal. | Inspeksi Tailwind config & CSS token audit. |
| **NFR-UI-04** | *Consistency* | Seluruh warna korporat PT Len (Navy, Merah Aksen, Neutral Surface), spasi (grid kelipatan 4px/8px), pola tombol aksi primer/sekunder, dan posisi navigasi (sidebar tetap + stepper progres 3 tahap) distandarkan melalui satu *Design Token System* di Tailwind CSS. | Verifikasi Storybook / komponen library UI. |
| **NFR-UI-05** | *Detectability* | Elemen status sistem kritis (status koneksi pipeline RAG, antrean *re-indexing*, peringatan dokumen *unverified*, dan indikator *PII detected*) wajib tampil pada zona tetap dengan penekanan visual yang jelas namun tidak menghalangi area kerja utama. | Uji visual pada resolusi desktop `1280×720` hingga `1920×1080` dan tablet `1024×768`. |

### 6.2 User Experience — ISO 9241-11 & ISO 9241-210
| ID | Standar | Persyaratan Spesifik & Metrik Terukur | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-UX-01** | **ISO 9241-11** (*Effectiveness*) | ≥ 90% peserta UAT (Marketing & PO) mampu menyelesaikan alur inti (*Intake MoM → Analisis RAG → Review PO → Export Draft Deck*) tanpa bantuan fasilitator; 0% draf *unverified* dapat diekspor tanpa watermark `DRAFT`. | Pengujian *usability task completion* pada min. 5 Marketing & 5 PO. |
| **NFR-UX-02** | **ISO 9241-11** (*Efficiency*) | Waktu pengerjaan *Intake MoM hingga Draf Dek 6 Slide* ≤ **15 menit** (turun drastis dari siklus konsultasi manual berhari-hari); waktu *PO Review* per proyek ≤ **10 menit** berkat sitasi langsung dan ringkasan gap. | Pengukuran *time-on-task* pada proyek sampel nyata PT Len. |
| **NFR-UX-03** | **ISO 9241-11** (*Satisfaction*) | Skor kepuasan pengguna menggunakan *System Usability Scale (SUS)* mencapai ≥ **75** (kategori *Good*). | Kuesioner SUS pasca-UAT. |
| **NFR-UX-04** | **ISO 9241-210** (*Human-Centred Design*) | Pengembangan MVP wajib mengikuti 4 iterasi HCD: (1) Wawancara kontekstual Marketing & PO (validasi *pain points* Slide 10), (2) Spesifikasi kebutuhan pengguna, (3) *Clickable prototype* & *usability testing* sebelum kode final, (4) Evaluasi iteratif pada proyek nyata. | Artefak riset pengguna, laporan *usability testing* iterasi 1 & 2. |
| **NFR-UX-05** | **ISO 9241-210** (*Explainable AI UX*) | AI harus memosisikan manusia sebagai pengambil keputusan (*Human-in-the-Loop*): setiap rekomendasi wajib memperlihatkan tingkat keyakinan, sumber kutipan, celah yang belum terjawab, dan tombol koreksi/override manual. | Verifikasi alur *Analysis Studio* & *Deck Generator*. |

### 6.3 Security — ISO/IEC 27001 & OWASP ASVS (Target: Level 2)
| ID | Standar & Kontrol | Persyaratan Keamanan Spesifik | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-SEC-01** | **ISO 27001** (A.8.24) & **ASVS V8/V9** | Seluruh komunikasi eksternal & internal wajib menggunakan **TLS 1.3** (HTTPS/HSTS); seluruh data sensitif (*database*, *MinIO object storage*, *backup*) terenkripsi **AES-256** (*at rest*). | SSL Labs / testssl scan & audit konfigurasi enkripsi DB/MinIO. |
| **NFR-SEC-02** | **ISO 27001** (A.5.15, A.8.2) & **ASVS V2/V3/V4** | Autentikasi kuat (SSO/OIDC atau hashing `Argon2id` + MFA + proteksi brute-force), token sesi disimpan pada cookie `HttpOnly`, `Secure`, `SameSite=Strict`, serta penegakan RBAC (*default deny*) di BFF pada setiap request. | Automated authz integration test & uji IDOR (*Insecure Direct Object Reference*). |
| **NFR-SEC-03** | **ASVS V13** (n8n Isolation) | Instance `n8n` **tidak boleh** terekspos langsung ke internet atau dipanggil langsung dari browser Vite. Webhook `n8n` hanya menerima trafik dari jaringan internal BFF dengan verifikasi signature **HMAC-SHA256** + timestamp *anti-replay*. | Network policy audit & penetration test terhadap endpoint n8n. |
| **NFR-SEC-04** | **ASVS V5 & V12** (Upload & Sanitization) | Validasi file upload ketat: pemeriksaan *magic bytes* (hanya PDF/DOCX asli), batas ukuran (50 MB katalog / 25 MB lampiran), pemindaian malware (mis. ClamAV container), penyimpanan pada bucket non-executable, serta sanitasi XSS pada tampilan Markdown/MoM. | Uji unggah file berbahaya (*polyglot/renamed exe*, EICAR test file, payload XSS). |
| **NFR-SEC-05** | **ASVS V1** + **OWASP LLM Top 10** (Prompt Injection) | Memisahkan secara tegas *system prompt* dan *untrusted user/document context* (delimiter terstruktur & JSON schema output validation di `n8n`); dokumen MoM/PDF tidak boleh mampu mengubah peran AI, mengekstrak *system prompt*, atau memicu node eksekusi kode arbitrer di `n8n`. | Red-teaming uji *Direct & Indirect Prompt Injection* pada MoM & PDF sampel. |
| **NFR-SEC-06** | **ISO 27001** (A.5.19) — Private AI Hosting | Model LLM & Embedding wajib di-host secara privat (*on-premise* atau *private VPC* dengan kontrak *zero data retention / no model training*) untuk mencegah kebocoran data teknis pertahanan. | Verifikasi arsitektur jaringan egress (*egress deny-list* ke API AI publik). |
| **NFR-SEC-07** | **ASVS V7 & V14** (Headers & Audit Logging) | Header keamanan aktif (`Content-Security-Policy` ketat tanpa `unsafe-inline`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, CORS whitelist tunggal). Log terstruktur JSON tanpa PII/token/stack trace ke klien. | Pemindaian OWASP ZAP & pemeriksaan header HTTP. |

### 6.4 Data Management — ISO/IEC 27001, ISO/IEC 27701 & ISO 8000
| ID | Standar | Persyaratan Tata Kelola & Kualitas Data | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-DATA-01** | **ISO 8000-110 / 8000-61** (*Master Data Quality*) | Setiap produk wajib mematuhi JSON Schema *Canonical Product Card* tervalidasi (tipe data, satuan metrik standar SI/Mil-Spec, enumerasi kategori/matra) dan terhubung ke **Canonical Alias Registry** untuk menghilangkan duplikasi penamaan (*e.g.* `MANDHALA (MK2)` ↔ `AXYS-CMS`). | Validasi skema otomatis pada API & uji konsistensi query lintas alias. |
| **NFR-DATA-02** | **ISO 8000-115** (*Data Provenance*) | Setiap vector chunk di `pgvector` dan setiap klaim pada hasil RAG wajib menyimpan metadata asal (*provenance*): `document_id`, `doc_version`, `file_sha256`, `page_number`, `extracted_at`, `po_validator_id`, dan `verified_at`. | Audit query `pgvector` & keterlacakan 100% sitasi ke halaman asli. |
| **NFR-DATA-03** | **ISO 8000** (*Completeness & Currency*) | Sistem menandai secara otomatis skor kelengkapan atribut teknis tiap produk (mendeteksi brosur minim angka seperti `AXYS-ISR`/`OMNICOM-GB`) serta memicu status `Stale / Re-index Required` bila dokumen baru diunggah atau usia verifikasi > 180 hari. | Uji siklus pembaruan dokumen & tampilan indikator kelengkapan. |
| **NFR-DATA-04** | **ISO/IEC 27701** (*PII Protection & Minimization*) | Sistem menerapkan klasifikasi PII untuk data akun pengguna dan entitas dalam MoM rapat: minimisasi pengumpulan data, fitur *PII detection & redaction* sebelum pemrosesan LLM, *purpose limitation*, serta prosedur penghapusan/anonimisasi PII (*right to erasure / retention expiry*). | Audit *Data Inventory / RoPA* (Record of Processing Activities) & uji redaksi PII. |
| **NFR-DATA-05** | **ISO/IEC 27001** (*Retention & Disposal*) | Kebijakan retensi terdokumentasi: draf proyek tidak aktif diarsipkan setelah 12 bulan, *audit log* disimpan minimal 24 bulan, penghapusan dokumen dari Knowledge Base wajib menghapus bersamaan file di MinIO **dan** seluruh vector chunks terkait di `pgvector` (*cascade purge*). | Uji *delete cascade* dokumen → memastikan 0 chunk tersisa di vector store. |

### 6.5 Accessibility — WCAG 2.2 (Level AA) & WAI-ARIA 1.2
| ID | Kriteria WCAG 2.2 / WAI-ARIA | Persyaratan Implementasi pada `Vite + Tailwind` | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-A11Y-01** | **WCAG 1.4.3 & 1.4.11** (*Contrast*) | Kontras teks normal minimal **4.5:1**, teks besar (≥18pt / 14pt bold) & komponen UI/badge minimal **3:1**. *(Catatan khusus: badge teks merah di atas latar merah muda pada mockup wajib digelapkan teksnya, mis. `text-red-800 bg-red-50`, agar lolos 4.5:1).* | Automated check `axe-core` + inspeksi manual kontras warna Tailwind. |
| **NFR-A11Y-02** | **WCAG 2.1.1, 2.4.7, 2.4.11** (*Keyboard & Focus*) | 100% fungsionalitas (navigasi sidebar, tag selector, upload file, matriks Fit-Gap, drawer sitasi, pratinjau slide) dapat diakses penuh lewat keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`, panah) dengan *focus ring* jelas (`focus-visible:ring-2`) dan tidak tertutup *sticky header/footer* (WCAG 2.4.11 *Focus Not Obscured*). | Manual keyboard-only walkthrough di seluruh alur MVP. |
| **NFR-A11Y-03** | **WCAG 2.5.7 & 2.5.8** (*Dragging & Target Size*) | Area unggah *drag-and-drop* wajib memiliki alternatif klik tunggal tombol unggah (2.5.7); seluruh elemen interaktif memiliki ukuran target minimum **24×24 CSS px** (rekomendasi 44×44 px pada aksi utama) (2.5.8). | Inspeksi DOM bounding box pada komponen tombol, chip, dan kontrol slide. |
| **NFR-A11Y-04** | **WCAG 3.3.1, 3.3.3, 3.3.7** (*Error & Redundant Entry*) | Validasi form menampilkan pesan error jelas yang terhubung secara programatis (`aria-invalid`, `aria-describedby`) beserta saran perbaikan; informasi yang sudah dimasukkan pada tahap Intake tidak perlu diketik ulang pada tahap Studio/Deck (3.3.7). | Uji validasi form dengan screen reader (NVDA/VoiceOver). |
| **NFR-A11Y-05** | **WAI-ARIA 1.2** (*Landmarks, Live Regions & Tables*) | Menggunakan semantic HTML (`<header>`, `<nav>`, `<main>`, `<aside>`); proses asinkron RAG & re-indexing mengumumkan perubahan status via `aria-live="polite"` / `role="status"`; modal menggunakan `role="dialog"` + `aria-modal="true"` + focus trap; Matriks Fit-Gap memakai `<table>` semantik dengan `<th scope="col/row">` dan `<caption>`. | Pengujian otomatis `jest-axe` / Playwright `axe` + uji NVDA screen reader. |

### 6.6 Performance — ISO/IEC 25010 (*Performance Efficiency*)
| ID | Sub-karakteristik | Target Metrik MVP | Strategi Pencapaian (`Vite` & `n8n RAG`) |
| :--- | :--- | :--- | :--- |
| **NFR-PERF-01** | *Time Behaviour — Frontend* | FCP ≤ **1.5 dtk**, LCP ≤ **2.5 dtk**, INP ≤ **200 ms**, CLS ≤ **0.1**; initial JS bundle gzipped ≤ **250 KB**. | Route-based lazy loading di Vite, Tailwind CSS purging, aset gambar terkompresi (WebP/SVG). |
| **NFR-PERF-02** | *Time Behaviour — API CRUD* | Response time API BFF (katalog, daftar proyek, simpan MoM/Catatan PO) p95 ≤ **500 ms**. | Index PostgreSQL teroptimasi, paginasi server-side, pemisahan jalur CRUD dari `n8n`. |
| **NFR-PERF-03** | *Time Behaviour — RAG Ingestion* | Pemrosesan 1 dokumen brosur PDF (1–20 halaman, ≤ 50 MB) hingga terindeks selesai asinkron dalam ≤ **60 dtk** (p95), dengan pembaruan progres tiap tahap. | `n8n` Queue Mode + Redis worker; deduplikasi embedding berbasis `sha256_checksum`. |
| **NFR-PERF-04** | *Time Behaviour — RAG Analysis* | Sintesis MoM → Ekstraksi kebutuhan + Hybrid Matching + Fit-Gap + Topologi selesai dalam ≤ **25 dtk** (p95), dengan umpan balik progres bertahap (*step progress* / SSE) mulai < **2 dtk**. | Paralelisasi retrieval di `n8n`, indeks HNSW pada `pgvector`, pembatasan Top-K terkalibrasi (mis. Top-8 per kebutuhan + reranking). |
| **NFR-PERF-05** | *Time Behaviour — Deck Export* | Generasi & unduhan `.pptx` / `.pdf` (6 slide) selesai dalam ≤ **10 dtk** (p95). | Template slide ringan berbasis struktur JSON tervalidasi. |
| **NFR-PERF-06** | *Capacity & Resource Utilization* | Mendukung minimal **30 pengguna simultan** (internal Marketing + PO), hingga **500 produk / 5.000 dokumen** (≤ 100.000 chunks) tanpa degradasi latency > 20%; penggunaan memori worker n8n dibatasi melalui container limits. | Load testing (k6) terhadap BFF & n8n webhook sebelum rilis. |

### 6.7 Software Quality, Architecture, Testing & Maintainability — ISO/IEC 12207 & ISO/IEC 25010
| ID | Standar | Persyaratan Rekayasa & Kualitas Perangkat Lunak | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-QA-01** | **ISO 25010** (*Modularity & Maintainability*) | Kode frontend (`Vite + TypeScript`) menggunakan *feature-based modular architecture* (`modules/knowledge-base`, `modules/intake`, `modules/studio`, `modules/deck`) dengan kontrak tipe DTO bersama (*shared Zod/OpenAPI schema*) antara Frontend, BFF, dan `n8n`. | Code review, strict TypeScript (`strict: true`), cyclomatic complexity check. |
| **NFR-QA-02** | **ISO 12207** (*Configuration Management*) | Seluruh workflow `n8n` (`WF-01` s.d. `WF-04`), prompt templates, dan skema migrasi DB wajib disimpan sebagai file JSON/SQL berversi di repositori Git (terpisah dari secrets) dengan *Semantic Versioning* (`v1.0.0`) dan *Pull Request review*. | Audit repositori Git & ekspor otomatis workflow n8n pada CI. |
| **NFR-QA-03** | **ISO 25010** (*Reliability & Fault Tolerance*) | Setiap workflow `n8n` wajib memiliki *error workflow handler*, *exponential backoff retry* (maks. 3 kali untuk error sementara LLM/OCR), *Dead-Letter Queue (DLQ)* untuk job gagal, dan *idempotency key* agar pengulangan tidak menggandakan vector chunks. | Chaos/failure injection test (simulasi timeout LLM & DB restart). |
| **NFR-QA-04** | **ISO 12207** (*Verification & Testing Pyramid*) | Cakupan pengujian otomatis wajib meliputi: (1) **Unit Test** (Vitest) ≥ **80%** pada logika Fit Score, PII redaction, validasi skema, & RBAC; (2) **Contract Test** JSON payload BFF ↔ n8n; (3) **Component & Accessibility Test** (Testing Library + `axe-core`); (4) **E2E Test** (Playwright) untuk 5 alur bisnis utama. | CI Pipeline pass gate 100% sebelum merge ke `main`. |
| **NFR-QA-05** | **ISO 25010** (*Functional Suitability — AI/RAG Evaluation*) | Wajib membangun **Golden Evaluation Dataset** berbasis 7 katalog sampel PT Len + minimal 15 skenario MoM (termasuk skenario kombinasi produk, nama alias berbeda, dan kebutuhan *out-of-portfolio / Not Suitable*). Target MVP: **Retrieval Recall@5 ≥ 85%**, **Citation Faithfulness ≥ 95%**, **Fabrication/Hallucination Rate < 2%**. | Evaluasi regresi otomatis tiap perubahan prompt, chunking, atau model LLM. |

### 6.8 DevOps & Deployment — ISO/IEC 20000-1 & NIST SSDF (SP 800-218)
| ID | Standar | Persyaratan Operasional, Service Management & Secure Delivery | Kriteria Verifikasi |
| :--- | :--- | :--- | :--- |
| **NFR-OPS-01** | **ISO/IEC 20000-1** (*Service Level & Availability*) | Target ketersediaan layanan MVP ≥ **99.0%** pada jam kerja operasional (Senin–Jumat 07.00–19.00 WIB); **RPO ≤ 24 jam** (backup harian terenkripsi PostgreSQL & MinIO), **RTO ≤ 4 jam** dengan uji pemulihan berkala. | Laporan *uptime monitoring* & simulasi *backup-restore drill*. |
| **NFR-OPS-02** | **ISO/IEC 20000-1** (*Change, Release & Incident Mgmt*) | Pemisahan lingkungan `Development → Staging → Production` berbasis Docker Compose / Kubernetes on-premise; setiap rilis memiliki catatan perubahan (*changelog*), persetujuan *Change Advisory*, dan prosedur *rollback* (termasuk migrasi DB & snapshot indeks vektor); alerting aktif ke tim IT saat n8n/DB/LLM bermasalah. | Dokumen SOP rilis, runbook insiden, dan dashboard observabilitas (Prometheus/Grafana/Loki). |
| **NFR-OPS-03** | **NIST SSDF — PO & PS** (*Prepare & Protect Software*) | Branch `main` & `release/*` diproteksi (wajib PR + review + signed commit); **nol** credential/API key di kode sumber maupun JSON `n8n` (seluruh secret dikelola lewat *Secret Manager* / Vault / encrypted env); container menggunakan *minimal non-root base images*. | Pemindaian secret (`gitleaks`/`trufflehog`) di CI & audit Dockerfile. |
| **NFR-OPS-04** | **NIST SSDF — PW** (*Produce Well-Secured Software*) | Pipeline CI/CD wajib menjalankan gerbang keamanan otomatis: **SAST** (ESLint Security + Semgrep), **SCA & SBOM** (`npm audit`, Trivy container scan, generasi CycloneDX SBOM), serta **DAST** (OWASP ZAP baseline scan) di lingkungan Staging sebelum promosi ke Production. | Artefak laporan CI/CD security scan & file SBOM per rilis. |
| **NFR-OPS-05** | **NIST SSDF — RV** (*Respond to Vulnerabilities*) | Pemantauan CVE berkelanjutan pada dependensi `Vite/npm`, `Node.js`, `PostgreSQL`, dan image `n8n`; SLA remediasi kerentanan: **Critical ≤ 48 jam**, **High ≤ 7 hari**, **Medium ≤ 30 hari**, dilengkapi *post-incident root cause analysis*. | Kebijakan patch management & log remediasi kerentanan. |

---

## 7. Model Data Konseptual & Skema Canonical (ISO 8000)

### 7.1 Entity-Relationship Diagram (ERD) MVP

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : "owns / validates"
    USERS ||--o{ PROJECTS : "creates"
    USERS ||--o{ PO_VALIDATIONS : "signs off"
    USERS ||--o{ AUDIT_LOGS : "triggers"

    PRODUCTS ||--o{ PRODUCT_ALIASES : "mapped by"
    PRODUCTS ||--o{ PRODUCT_DOCUMENTS : "documented by"
    PRODUCTS ||--o{ PRODUCT_COMPATIBILITY : "integrates with"
    PRODUCT_DOCUMENTS ||--o{ DOCUMENT_CHUNKS : "split into"

    PROJECTS ||--o{ PROJECT_ATTACHMENTS : "includes"
    PROJECTS ||--o{ ANALYSIS_RUNS : "evaluated by"
    ANALYSIS_RUNS ||--o{ REQUIREMENT_MATCHES : "produces"
    REQUIREMENT_MATCHES }o--o{ DOCUMENT_CHUNKS : "cited from"
    ANALYSIS_RUNS ||--o{ PO_VALIDATIONS : "reviewed in"
    ANALYSIS_RUNS ||--o{ PROPOSAL_DECKS : "generates"
    ANALYSIS_RUNS ||--o{ UNMET_DEMAND_LOGS : "logs gaps to"
```

### 7.2 Skema Canonical Product Card & Provenance Metadata (ISO 8000)
```json
{
  "product_id": "len-cms-mandhala",
  "canonical_name": "MANDHALA (MK2) Combat Management System",
  "aliases": ["AXYS-CMS", "MANDHALA-NG", "CMS Mandhala", "Len CMS"],
  "category": "Command & Control / CMS",
  "sectors": ["Defense - Naval", "Civil - Maritime Surveillance"],
  "compatible_platforms": ["KCR", "KPC", "PKR", "OPV", "Frigate"],
  "compatible_products": ["len-tdl-link-id", "len-comm-omnicom-nv", "len-radar-axys-md"],
  "technical_specs": {
    "display": "30-32 inch LCD up to 2K",
    "power_watt": 1800,
    "weight_kg": 150,
    "dimensions_mm": "953x833x1496",
    "network": "Gigabit Ethernet Data & Video",
    "completeness_score": 0.85
  },
  "po_tacit_notes": "Mendukung integrasi sensor pihak ketiga via konverter protokol C-104 (lead time 4 minggu).",
  "governance": {
    "status": "VERIFIED",
    "owner_po_id": "PO-884",
    "verified_at": "2026-12-10T08:00:00Z",
    "source_checksum_sha256": "9af41888..."
  }
}
```

---

## 8. Analisis Risiko Utama & Strategi Mitigasi

| No | Risiko | Dampak | Mitigasi Terintegrasi dalam MVP |
| :---: | :--- | :---: | :--- |
| **R1** | **Halusinasi / Over-promising AI** (klaim teknis tanpa dasar katalog) | Kritis | Mandatory citation grounding (`FR-RAG-03`), prompt strict JSON + fallback `Gap/Unverified`, watermark `DRAFT` sebelum `PO VERIFIED`, serta evaluasi *Golden Dataset* (`NFR-QA-05`). |
| **R2** | **Brosur minim angka & OCR rusak** (terbukti pada `AXYS-ISR`, `OMNICOM-GB`) | Tinggi | Pipeline `n8n` dengan *OCR/Vision fallback* (`FR-KB-04`), input *PO Tacit Knowledge* terstruktur (`FR-KB-03`), dan indikator *Data Completeness* (ISO 8000). |
| **R3** | **Inkonsistensi penamaan produk** (`MANDHALA` vs `AXYS-CMS`) | Tinggi | *Canonical Alias Registry* (`FR-KB-02`) yang otomatis memperluas query retrieval di `n8n WF-02`. |
| **R4** | **Kebocoran data pertahanan / PII** ke pihak eksternal | Kritis | Private/on-premise LLM & storage (`NFR-SEC-06`), isolasi `n8n` di belakang BFF (`NFR-SEC-03`), dan *PII pre-check/redaction* sebelum sintesis (`FR-INT-03`, ISO 27701). |
| **R5** | **PO terlalu sibuk untuk menginput/memvalidasi data** | Tinggi | Proses onboarding awal dipandu *auto-extraction* dari PDF (PO cukup merevisi & klik *Verify*), serta tampilan *Analysis Studio* ringkas dengan target waktu review ≤ 10 menit (`NFR-UX-02`). |

---

## 9. Matriks Keterlacakan Ringkas (Traceability Matrix)

| Permasalahan Proposal | Requirement Fungsional (FR) | Standar / NFR Terkait | Verifikasi Utama |
| :--- | :--- | :--- | :--- |
| Kebutuhan rapat bukan spek & solusi butuh kombinasi produk | `FR-INT-01..02`, `FR-RAG-01..05` | ISO 25010 (`NFR-QA-05`, `NFR-PERF-04`), ISO 9241-11 (`NFR-UX-02`) | Golden Dataset RAG Eval + E2E Test |
| Risiko *over-promising* & dek manual inkonsisten | `FR-RAG-03`, `FR-PO-01..02`, `FR-DECK-01..03` | ISO 9241-210 (`NFR-UX-05`), ISO 8000 (`NFR-DATA-02`) | Citation audit & Watermark test |
| PO *bottleneck* & *tacit knowledge* tidak terdokumentasi | `FR-KB-01`, `FR-KB-03`, `FR-KB-05`, `FR-PO-01` | ISO 9241-11 (`NFR-UX-01..03`), ISO 8000 (`NFR-DATA-03`) | UAT Marketing & PO (SUS ≥ 75) |
| Drift nama dokumen (`MANDHALA` vs `AXYS-CMS`) | `FR-KB-02`, `FR-KB-04` | ISO 8000 (`NFR-DATA-01`) | Uji query lintas alias |
| Permintaan *"Not Suitable"* tidak tercatat | `FR-PO-01`, `FR-LOG-02` | ISO 8000, ISO 9241-125 (`NFR-UI-02`) | Uji pencatatan & ekspor CSV Demand Log |
| Data pertahanan sensitif & PII dalam MoM | `FR-AUTH-01..03`, `FR-INT-03` | ISO 27001, OWASP ASVS L2, ISO 27701, NIST SSDF | Pentest, OWASP ZAP, Red-team Prompt Injection, CI Security Gate |
| Aksesibilitas & kualitas tampilan korporat | Seluruh UI Modul 1–5 | ISO 9241-125, WCAG 2.2 AA, WAI-ARIA 1.2 | `axe-core`, kontras warna, uji keyboard & NVDA |
| Reliabilitas & pemeliharaan sistem `n8n + Vite` | Pipeline `WF-01..04` | ISO/IEC 12207, ISO/IEC 25010, ISO/IEC 20000-1 | Load test (k6), Chaos/DLQ test, Backup-Restore drill |
