export type UserRole = 'marketing' | 'product_manager' | 'admin';

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; subtitle: string; canTrain: boolean }
> = {
  marketing: {
    label: 'Marketing / Presales',
    shortLabel: 'Marketing',
    subtitle: 'Katalog, MoM Matcher & Proposal',
    canTrain: false,
  },
  product_manager: {
    label: 'Product Manager',
    shortLabel: 'Product Manager',
    subtitle: 'Akses penuh + Training Bahan RAG',
    canTrain: true,
  },
  admin: {
    label: 'Admin Sistem',
    shortLabel: 'Admin',
    subtitle: 'Kontrol penuh & Manajemen Indeks RAG',
    canTrain: true,
  },
};

export type FitStatus = 'MATCH' | 'PARTIAL' | 'GAP';

export interface RecommendedProduct {
  name: string;
  role: string;
  fit_status: FitStatus;
}

export interface CitationItem {
  source_file: string;
  page: string;
  product: string;
  quote: string;
}

export interface PrismRagResponse {
  summary: string;
  recommended_products: RecommendedProduct[];
  technical_gaps: string[];
  citations: CitationItem[];
  latency_ms?: number;
  session_id?: string;
}

export interface ChatTurn {
  id: string;
  prompt: string;
  createdAt: string;
  createdDate?: string;
  response: PrismRagResponse;
}

export interface TrainDocPayload {
  canonical_product: string;
  aliases: string;
  category: string;
  source_file: string;
  content: string;
  submitted_by_role: string;
}

export interface TrainingRecord {
  id: string;
  canonical_product: string;
  aliases: string;
  category: string;
  source_file: string;
  char_count: number;
  chunks_indexed: number;
  mode: 'n8n_live' | 'local_preview';
  submitted_by_role: string;
  created_at: string;
}

export interface PresetPrompt {
  id: string;
  title: string;
  tag: string;
  prompt: string;
}

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: 'preset-maritime',
    title: 'Patroli Maritim Multi-Produk (TNI AL)',
    tag: 'Multi-Product RAG',
    prompt:
      'TNI AL butuh sistem patroli maritim udara-laut terintegrasi dengan pesawat MPA, UAV jarak jauh 150 km, dan datalink nasional bebas embargo. Produk PT Len apa saja yang cocok dikombinasikan dan apa gap speknya?',
  },
  {
    id: 'preset-cms-alias',
    title: 'Spek Teknis CMS (Uji Alias Mandhala)',
    tag: 'Alias & Numeric',
    prompt:
      'Berapa konsumsi daya listrik, berat total, dimensi, dan ukuran layar Combat Management System MANDHALA (MK2) / AXYS-CMS untuk kapal perang?',
  },
  {
    id: 'preset-antihallucination',
    title: 'Uji Anti-Halusinasi (OMNICOM-GB & AXYS-ISR)',
    tag: 'Gap Detection',
    prompt:
      'Berapa konsumsi daya (Watt), berat (kg), dan dimensi fisik dari OMNICOM-GB serta AXYS-ISR menurut katalog PT Len?',
  },
  {
    id: 'preset-civil-unmet',
    title: 'Sektor Sipil + Kebutuhan di Luar Katalog',
    tag: 'Civil & Unmet Demand',
    prompt:
      'Pemda ingin sistem manajemen armada bus listrik lengkap dengan pembayaran cashless (e-money) dan passenger info, ditambah sistem senjata laser anti-drone 50 kW. Apa yang bisa dipenuhi PT Len dan mana yang tidak tersedia?',
  },
];

export async function queryPrismRag(
  prompt: string,
  sessionId: string
): Promise<PrismRagResponse> {
  const res = await fetch('/api/rag', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session_id: sessionId,
      prompt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `n8n RAG mengembalikan status ${res.status}. ${errText || 'Pastikan WF-2 sudah aktif (Published) di n8n.'}`
    );
  }

  const data = (await res.json()) as Partial<PrismRagResponse>;

  return {
    summary: data.summary || 'Tidak ada ringkasan yang dikembalikan oleh AI.',
    recommended_products: Array.isArray(data.recommended_products)
      ? data.recommended_products
      : [],
    technical_gaps: Array.isArray(data.technical_gaps) ? data.technical_gaps : [],
    citations: Array.isArray(data.citations) ? data.citations : [],
    latency_ms: typeof data.latency_ms === 'number' ? data.latency_ms : undefined,
    session_id: data.session_id,
  };
}

export async function submitTrainingDocument(
  payload: TrainDocPayload
): Promise<{ status: string; chunks_indexed: number; doc_id?: string }> {
  const res = await fetch('/api/train', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      doc_id: `DOC-UI-${Date.now()}`,
      ...payload,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Webhook training n8n (WF-3) belum aktif (HTTP ${res.status}). ${
        errText ? errText.slice(0, 140) : 'Import & Publish file n8n-workflows/WF-3-Train-From-UI.json di n8n.'
      }`
    );
  }

  const data = (await res.json()) as {
    status?: string;
    chunks_indexed?: number;
    doc_id?: string;
  };

  return {
    status: data.status || 'success',
    chunks_indexed: typeof data.chunks_indexed === 'number' ? data.chunks_indexed : 1,
    doc_id: data.doc_id,
  };
}
