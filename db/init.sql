-- PRISM AI Demo Awal — Schema PostgreSQL + pgvector
-- Otomatis dijalankan saat container prism-postgres pertama kali dibuat.

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Metadata dokumen brosur sumber (ISO 8000 provenance ringan)
CREATE TABLE IF NOT EXISTS knowledge_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doc_code VARCHAR(64) UNIQUE NOT NULL,
    source_file VARCHAR(255) NOT NULL,
    source_sha256 VARCHAR(64),
    canonical_product VARCHAR(255) NOT NULL,
    aliases TEXT,
    specs_status VARCHAR(64) DEFAULT 'PARTIAL',
    indexed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Chunk teks & embedding vektor (kompatibel dengan node Postgres PGVector Store di n8n)
-- Kolom embedding menggunakan tipe 'vector' fleksibel agar cocok untuk Gemini (768/3072),
-- OpenAI (1536), maupun Ollama (768) tanpa konflik dimensi.
CREATE TABLE IF NOT EXISTS document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES knowledge_documents(id) ON DELETE CASCADE,
    page_ref VARCHAR(64),
    text TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    embedding vector,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_document_chunks_metadata
    ON document_chunks USING GIN (metadata);

-- 3. Log percobaan prompt & hasil evaluasi demo
CREATE TABLE IF NOT EXISTS demo_prompt_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id VARCHAR(128) NOT NULL,
    user_prompt TEXT NOT NULL,
    ai_summary TEXT,
    recommended_products JSONB NOT NULL DEFAULT '[]'::jsonb,
    citations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    technical_gaps_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_demo_prompt_logs_session
    ON demo_prompt_logs (session_id, created_at DESC);
