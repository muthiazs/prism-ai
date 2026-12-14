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
  response: PrismRagResponse;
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
