import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Grid,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { PrismRagResponse, queryPrismRag } from '../lib/api';

interface PresentationDeckProps {
  initialSlide?: number;
  onLaunchLiveDemo: (fromSlide: number) => void;
}

const TOTAL_SLIDES = 9;

const SLIDE_TITLES = [
  '1. Sampul — PRISM',
  '2. Studi Kasus Interaktif (Perjalanan Dinas)',
  '3. Akar Masalah & Tester Alias',
  '4. Showcase 3 Layar PRISM ala Leno',
  '5. Live Demo TNI AL (Live RAG di Slide)',
  '6. Role-Based & Training RAG',
  '7. Arsitektur: Prototipe vs Enterprise',
  '8. Prospek Portofolio & Track Record',
  '9. Roadmap & Penutup',
];

const APP_VIEWS = [
  {
    id: 'home-light',
    label: 'Cari Solusi AI',
    shortDesc: 'Upload MoM (.pdf/.docx/.txt) langsung above-the-fold',
    img: '/deck/shot-home-light.png',
  },
  {
    id: 'catalog',
    label: 'Katalog 17 Produk',
    shortDesc: 'Search alias (NDDU, TDL, CMS) + Modal Detail Spek',
    img: '/deck/shot-catalog-light.png',
  },
  {
    id: 'dark',
    label: 'Mode Gelap Leno',
    shortDesc: 'Switch instan Merah PT Len ↔ Navy Dark Mode',
    img: '/deck/shot-home-dark.png',
  },
  {
    id: 'training',
    label: 'Training Bahan RAG',
    shortDesc: 'Upload brosur baru & Tacit Knowledge ke pgvector',
    img: '/deck/shot-training-pm.png',
  },
] as const;

const ALIAS_TEST_ITEMS = [
  {
    raw: 'NDDU',
    canonical: 'CENTRINAV',
    category: 'Naval & Navigation',
    status: 'Spek Lengkap (100 Hz, 32 Port, 20 GbE)',
    note: 'Filename brosur adalah NDDU Eng Ver.pdf, namun nama produk resminya CENTRINAV. PRISM memetakan keduanya otomatis.',
  },
  {
    raw: 'AXYS-CMS / MANDHALA-NG',
    canonical: 'MANDHALA (MK2)',
    category: 'Combat Management System',
    status: 'Spek Lengkap (1800 W, ±150 kg, 2K LCD)',
    note: 'Katalog 2025 menulis AXYS-CMS / MANDHALA-NG tanpa angka daya, sementara brosur satuan CMS Eng Ver.pdf memuat spek lengkap.',
  },
  {
    raw: 'OMNICORE-NV',
    canonical: 'OMNICOM-NV',
    category: 'Naval Communications',
    status: 'Spek Lengkap (IP54/IP67, PoE 48VDC)',
    note: 'Terdapat typo naming drift "OMNICORE-NV" di teks katalog hal. 10. PRISM menyatukannya ke produk kanonikal OMNICOM-NV.',
  },
  {
    raw: 'TDL',
    canonical: 'Link ID',
    category: 'National Tactical Data Link',
    status: 'Perlu Info PO (Bit-rate & Cipher)',
    note: 'Tactical Data Link nasional bebas embargo. Fitur operasional lengkap di brosur, namun detail bit-rate & enkripsi ditandai Technical Gap.',
  },
  {
    raw: 'AXYS-ISR',
    canonical: 'AXYS-ISR (ISR C2)',
    category: 'Command & Control',
    status: 'Perlu Info PO (Daya, Bobot, Dimensi)',
    note: 'Judul grafis brosur sempat rusak saat OCR standar. Di data_clean sudah bersih & status spek kosong ditandai agar AI tidak halusinasi.',
  },
] as const;

const TRACK_RECORD_SAMPLES = [
  {
    id: 'link-id',
    product: 'Link ID (TDL)',
    badge: 'INSTALLED BASE ARMADA',
    withoutTrack:
      'Link ID adalah Tactical Data Link nasional bebas embargo dengan dukungan multi-mode LOS, ELOS, dan BLOS untuk interoperabilitas C2 dan CMS.',
    withTrack:
      'Link ID adalah Tactical Data Link nasional bebas embargo (LOS/ELOS/BLOS) yang telah terbukti terpasang & beroperasi aktif pada kapal kelas X, Y, dan Z (total N unit KRI) — siap direplikasi dengan risiko integrasi minimal.',
    stats: [
      { k: 'Kelas Kapal', v: 'Kelas X, Y, Z' },
      { k: 'Total Unit', v: 'N Unit KRI Aktif' },
      { k: 'Status', v: 'Proven di Lapangan' },
    ],
  },
  {
    id: 'cms',
    product: 'MANDHALA CMS',
    badge: 'PORTOFOLIO PROYEK KRI',
    withoutTrack:
      'MANDHALA (MK2) / AXYS-CMS merupakan Combat Management System dengan daya 1800W, berat ±150 kg, dan layar 30–32" 2K untuk kapal perang.',
    withTrack:
      'MANDHALA (MK2) / AXYS-CMS (1800W, ±150 kg, 2K LCD) memiliki rekam jejak modernisasi pada proyek KRI A & B dengan integrasi teruji ke Tracking/Surveillance Radar, EO/IR, ESM, serta Link ID.',
    stats: [
      { k: 'Proyek Sukses', v: 'Modernisasi KRI A & B' },
      { k: 'Integrasi', v: 'Radar, EO/IR, TDL' },
      { k: 'Nilai Tambah', v: 'Referensi Teknis Nyata' },
    ],
  },
  {
    id: 'centrinav',
    product: 'CENTRINAV',
    badge: 'REFERENSI MARITIM',
    withoutTrack:
      'CENTRINAV (NDDU) mendistribusikan data navigasi real-time hingga 100 Hz dengan dukungan protokol NMEA-0183 dan IEC 61162-1/2/450.',
    withTrack:
      'CENTRINAV (100 Hz, 32 port serial/digital, 20 port GbE) telah terimplementasi pada armada permukaan TNI AL dengan kestabilan sinkronisasi GPS/IRIG-B menuju Radar Navigasi, WECDIS, dan CMS.',
    stats: [
      { k: 'Platform', v: 'Kapal Permukaan' },
      { k: 'Protokol', v: 'NMEA & IEC 61162' },
      { k: 'Keandalan', v: 'Marine-Grade UPS' },
    ],
  },
] as const;

const ARCH_LAYERS = [
  {
    id: 'access',
    label: '1. Frontend & Akses',
    proto: 'Vite + React + TS + Tailwind (UI ala Leno, parser PDF/DOCX di browser, export jsPDF & PptxGenJS, Role Switcher demo tanpa login).',
    enterprise: 'Thin API Gateway (BFF) + integrasi SSO Leno (OIDC/LDAP) + MFA, RBAC penuh (Marketing / PO / Admin), WAF & Rate Limiting.',
    standards: 'OWASP ASVS Level 2 • WCAG 2.2 AA • WAI-ARIA • ISO 9241-125',
  },
  {
    id: 'orch',
    label: '2. Orkestrasi & Hosting',
    proto: 'n8n Self-Hosted di Docker lokal (WF-1 Ingest data_clean, WF-2 RAG Match, WF-3 Train langsung dari UI).',
    enterprise: 'On-Premise Server / Private VPC PT Len + n8n Queue Mode (Redis) + Private Object Storage terenkripsi AES-256 (MinIO).',
    standards: 'ISO/IEC 27001 • ISO/IEC 25010 • ISO/IEC 20000-1 • NIST SSDF',
  },
  {
    id: 'db',
    label: '3. Vector DB & Tata Kelola',
    proto: 'PostgreSQL 16 + pgvector lokal (76 chunks terindeks bersih + tabel demo_prompt_logs).',
    enterprise: 'PostgreSQL + pgvector High Availability (backup terenkripsi), Canonical Alias Registry, Audit Log immutable & Unmet Demand Log.',
    standards: 'ISO 8000 (Data Quality & Provenance) • ISO/IEC 27701 (Masking PII)',
  },
  {
    id: 'llm',
    label: '4. Model AI & Privasi Data',
    proto: 'Google Gemini API (gemini-embedding-001 & gemini-3.5-flash-lite) — aman khusus untuk katalog brosur publik/non-rahasia.',
    enterprise: 'Self-Hosted Private LLM di GPU internal (vLLM / Ollama: Qwen, Llama, Mistral) atau Private Cloud Zero-Data-Retention.',
    standards: 'Kedaulatan Data 100% Internal • Zero External Data Training',
  },
] as const;

const TNI_AL_LIVE_PROMPT =
  'TNI AL butuh paket sistem elektronik kapal perang & patroli maritim: Combat Management System (daya & berat), distribusi navigasi 100 Hz, intercom kapal IP67, UAV jarak 150 km, dan datalink nasional bebas embargo. Produk PT Len apa saja yang cocok dan apa gap speknya?';

export default function PresentationDeck({
  initialSlide = 1,
  onLaunchLiveDemo,
}: PresentationDeckProps) {
  const [slide, setSlide] = useState<number>(() =>
    Math.min(Math.max(initialSlide, 1), TOTAL_SLIDES)
  );
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Slide 2 — Interactive 4-Chapter Business Trip Story + Upload Simulator
  const [storyStep, setStoryStep] = useState<1 | 2 | 3 | 4>(1);
  const [simRunning, setSimRunning] = useState(false);
  const [simDone, setSimDone] = useState(false);

  // Slide 3 — Interactive Alias & Gap Tester
  const [selectedAliasIdx, setSelectedAliasIdx] = useState<number>(0);

  // Slide 4 — Interactive 3-Screen Laptop Switcher
  const [activeViewIdx, setActiveViewIdx] = useState<number>(0);

  // Slide 5 — Interactive Tab (Screenshot Preview vs REAL Live n8n Query!)
  const [demoTab, setDemoTab] = useState<'preview' | 'live'>('preview');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveResult, setLiveResult] = useState<PrismRagResponse | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  // Slide 6 — Interactive Role Permission Simulator
  const [previewRole, setPreviewRole] = useState<'marketing' | 'pm' | 'admin'>('pm');

  // Slide 7 — Interactive Architecture Layer Inspector
  const [selectedLayerIdx, setSelectedLayerIdx] = useState<number>(0);

  // Slide 8 — Interactive Proposal Track Record Builder
  const [activeTrackIdx, setActiveTrackIdx] = useState<number>(0);
  const [includeTrackRecord, setIncludeTrackRecord] = useState<boolean>(true);

  // Slide 9 — Interactive Roadmap Phase Focus
  const [activePhase, setActivePhase] = useState<number>(0);

  const goNext = useCallback(() => {
    setSlide((s) => Math.min(s + 1, TOTAL_SLIDES));
  }, []);

  const goPrev = useCallback(() => {
    setSlide((s) => Math.max(s - 1, 1));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        setShowGrid(false);
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setShowGrid(false);
        goPrev();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setShowGrid((g) => !g);
      } else if (e.key === 'Escape') {
        setShowGrid(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, toggleFullscreen]);

  function runStoryPrismSim() {
    setStoryStep(4);
    setSimDone(false);
    setSimRunning(true);
    setTimeout(() => {
      setSimRunning(false);
      setSimDone(true);
    }, 950);
  }

  async function runLiveSlideQuery() {
    setDemoTab('live');
    setLiveError(null);
    setLiveLoading(true);
    try {
      const res = await queryPrismRag(TNI_AL_LIVE_PROMPT, 'deck-live-slide5');
      setLiveResult(res);
    } catch (err) {
      setLiveError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke n8n WF-2. Pastikan Docker n8n sedang menyala.'
      );
    } finally {
      setLiveLoading(false);
    }
  }

  // Tight PT Len Corporate Header
  function renderLenHeader(
    eyebrow: string,
    mainTitle: string,
    sectionNum: number,
    sectionTitle: string,
    subtitle: string,
    pills?: string[]
  ) {
    return (
      <div className="shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              {eyebrow}
            </p>
            <h1 className="mt-0.5 inline-block bg-gradient-to-r from-[#003EB8] via-[#005CE6] to-[#0099FF] bg-clip-text text-2xl font-extrabold uppercase tracking-tight text-transparent sm:text-[30px] leading-tight">
              {mainTitle}
            </h1>
          </div>
          <img
            src="/deck/logo-defend-len.png"
            alt="DEFEND ID | PT Len Industri"
            className="hidden h-10 w-auto shrink-0 object-contain sm:block"
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E11D48] text-xs font-extrabold text-white shadow-xs">
            {sectionNum}
          </span>
          <h2 className="text-base font-bold text-slate-900 sm:text-xl">
            {sectionTitle}
          </h2>
          {pills && pills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:ml-2">
              {pills.map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-3 py-0.5 text-[11px] font-bold text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  {pill}
                </span>
              ))}
            </div>
          )}
        </div>

        <p className="mt-1 pl-10 text-xs text-slate-600 sm:text-sm">
          {subtitle}
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-gradient-to-br from-[#F7FAFF] via-[#F1F5FC] to-[#FDF2F5] text-slate-900 select-none">
      {/* AMBIENT CORPORATE MESH GRADIENTS (AI-X BLUE + PT LEN ROSE) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-gradient-to-bl from-[#00B4FF]/25 via-[#0066FF]/15 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 -left-24 h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-[#E11D48]/18 via-[#FB7185]/10 to-transparent blur-3xl" />
        <div className="absolute left-1/3 top-1/3 h-[340px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#0066FF]/8 via-[#38BDF8]/10 to-transparent blur-3xl" />
      </div>

      {/* FULL-STAGE DENSE CANVAS (ZERO MIDDLE VOID) */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3.5 sm:px-8 sm:py-4 lg:px-10">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3">
          {/* =============================================================== */}
          {/* SLIDE 1 — CLEAN CORPORATE COVER (FULL & ANCHORED)               */}
          {/* =============================================================== */}
          {slide === 1 && (
            <div className="relative flex flex-1 flex-col gap-3.5">
              <div className="pointer-events-none fixed inset-y-0 left-0 w-2 bg-gradient-to-b from-[#005CE6] via-[#005CE6] to-[#E11D48]" />

              {/* Top Brand Row */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
                <div className="flex items-center gap-4">
                  <img
                    src="/deck/logo-defend-len.png"
                    alt="DEFEND ID | Len"
                    className="h-10 w-auto object-contain"
                  />
                  <span className="h-7 w-px bg-slate-300" />
                  <img
                    src="/deck/logo-aix.png"
                    alt="AI-X"
                    className="h-9 w-auto object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Prototipe Live • n8n RAG + pgvector Aktif
                </span>
              </div>

              {/* Center Hero Split (Stretches cleanly to fill center!) */}
              <div className="grid flex-1 items-center gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-center lg:col-span-5">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                    Demo Prototipe Inovasi Presales
                  </p>
                  <h1 className="mt-1 inline-block bg-gradient-to-r from-[#003EB8] via-[#0066FF] to-[#00B4FF] bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
                    PRISM
                  </h1>
                  <p className="mt-2 text-lg font-bold leading-snug text-slate-900 sm:text-2xl">
                    Product Recommendation &amp; Intelligence for Solution Matching
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    Asisten AI berbasis RAG yang menerjemahkan dokumen spesifikasi teknis &amp; MoM pelanggan menjadi rekomendasi paket produk PT Len yang akurat, terikat sitasi halaman, dan siap diekspor ke PDF / PPTX.
                  </p>

                  {/* Compact 4-Step Visual Flow Pills */}
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {[
                      { n: '1', t: 'Upload MoM / Spek' },
                      { n: '2', t: 'RAG Match 17 Produk' },
                      { n: '3', t: 'Sitasi & Deteksi Gap' },
                      { n: '4', t: 'Export PDF & PPTX' },
                    ].map((st) => (
                      <div
                        key={st.n}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-2xs"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E11D48] text-[10px] font-extrabold text-white">
                          {st.n}
                        </span>
                        <span>{st.t}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#005CE6] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0047B3]"
                    >
                      Mulai Presentasi
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchLiveDemo(1)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#005CE6] hover:text-[#005CE6]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Buka Aplikasi Live
                    </button>
                  </div>
                </div>

                {/* Larger Real App Laptop Mockup */}
                <div className="lg:col-span-7">
                  <div className="mx-auto max-w-[780px]">
                    <div className="rounded-t-2xl border-[10px] border-slate-800 bg-slate-800 shadow-2xl">
                      <div className="mb-1 flex justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                      </div>
                      <img
                        src="/deck/shot-home-light.png"
                        alt="Tampilan Asli Aplikasi PRISM"
                        className="w-full rounded-sm object-cover"
                      />
                    </div>
                    <div className="mx-[-3%] h-3.5 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400 shadow-md">
                      <div className="mx-auto h-1 w-24 rounded-b-md bg-slate-500/70" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 4-KPI Strip */}
              <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { val: '17 Produk', sub: 'Katalog DEFEND ID 2025 Terindeks', col: 'text-[#005CE6]' },
                  { val: '76 Chunks', sub: 'Data Bersih + Alias Kanonikal (pgvector)', col: 'text-[#E11D48]' },
                  { val: '~15 Detik', sub: 'Dari Upload Spek ke Rekomendasi Solusi', col: 'text-emerald-700' },
                  { val: '100% Sitasi', sub: 'File & Halaman Brosur + Technical Gaps', col: 'text-slate-900' },
                ].map((kpi) => (
                  <div
                    key={kpi.val}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs"
                  >
                    <p className={`text-xl font-black ${kpi.col}`}>{kpi.val}</p>
                    <p className="text-[11px] font-medium text-slate-500">{kpi.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 2 — ① INTERACTIVE 4-CHAPTER STUDY CASE + TIME BAR CHART   */}
          {/* =============================================================== */}
          {slide === 2 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Latar Belakang • Studi Kasus Interaktif',
                'Mengapa PRISM Dibutuhkan di Lapangan?',
                1,
                'Simulasi Kejadian Nyata Saat Perjalanan Dinas',
                'Klik tiap babak (1 → 4) untuk menyimulasikan kejadian nyata di perjalanan dinas dan membandingkannya dengan PRISM:'
              )}

              {/* Interactive 4-Chapter Story Stepper Bar */}
              <div className="grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-4">
                {[
                  { id: 1 as const, time: '14:02', title: 'Babak 1: Pesan Mendadak', tag: 'Di Perjalanan Dinas' },
                  { id: 2 as const, time: '14:15–17:30', title: 'Babak 2: Cek Manual', tag: 'Baca 48 Hal & 7 Brosur' },
                  { id: 3 as const, time: '17:45', title: 'Babak 3: Balasan Telat', tag: '3 Jam 43 Menit Berlalu' },
                  { id: 4 as const, time: '14:02:15', title: 'Babak 4: Pakai PRISM!', tag: '⚡ Simulasi 15 Detik' },
                ].map((ch) => {
                  const active = storyStep === ch.id;
                  const isPrism = ch.id === 4;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setStoryStep(ch.id);
                        if (ch.id === 4 && !simDone) runStoryPrismSim();
                      }}
                      className={`rounded-xl border px-3.5 py-2 text-left transition ${
                        active
                          ? isPrism
                            ? 'border-[#005CE6] bg-[#005CE6] text-white shadow-md'
                            : 'border-[#E11D48] bg-[#E11D48] text-white shadow-md'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-[#005CE6]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase opacity-85">
                        <span>{ch.time}</span>
                        <span>{ch.tag}</span>
                      </div>
                      <p className="mt-0.5 text-xs font-extrabold sm:text-sm">
                        {ch.title}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Main 12-Col Full-Height Interactive Stage */}
              <div className="grid flex-1 items-stretch gap-4 lg:grid-cols-12">
                {/* LEFT: Interactive Phone Chat */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-6">
                  <div
                    className={`flex items-center justify-between px-5 py-3 text-white transition-colors ${
                      storyStep === 4 ? 'bg-[#005CE6]' : 'bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <div>
                        <p className="text-xs font-bold">Rekan / Pimpinan Proyek</p>
                        <p className="text-[10px] text-white/75">
                          Lokasi Karyawan: Sedang Perjalanan Dinas Luar Kota
                        </p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-black/25 px-3 py-1 text-right">
                      <p className="text-[9px] uppercase tracking-wider text-white/70">
                        Waktu Respon
                      </p>
                      <p className="font-mono text-sm font-black">
                        {storyStep === 1 && '00:00:00'}
                        {storyStep === 2 && '02:18:45 ⏳'}
                        {storyStep === 3 && '03:43:00'}
                        {storyStep === 4 && '00:00:15 ⚡'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-center space-y-3 bg-slate-50 p-5">
                    <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 shadow-2xs">
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-[#8E1B22]">
                        <FileText className="h-3.5 w-3.5" />
                        Spek_Teknis_Perusahaan_X.pdf • 48 Halaman
                      </div>
                      <p className="text-xs leading-relaxed text-slate-800 sm:text-sm">
                        &ldquo;Pak, dari dokumen Spesifikasi Teknis Perusahaan X (calon partner proyek) ini, apakah ada yang bisa di-provide dari Len?&rdquo;
                      </p>
                      <p className="mt-1 text-right text-[10px] text-slate-400">14:02</p>
                    </div>

                    {(storyStep === 2 || storyStep === 3) && (
                      <div className="flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-[11px] font-bold text-amber-800">
                          <Clock className="h-3.5 w-3.5" />
                          {storyStep === 2
                            ? 'Karyawan membaca PDF 48 hal di jalan & mencari brosur satu per satu...'
                            : 'Penanya menunggu 3 jam 43 menit hingga balasan akhirnya dikirim'}
                        </span>
                      </div>
                    )}

                    {storyStep === 3 && (
                      <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm border border-slate-200 bg-slate-100 p-4">
                        <p className="text-xs leading-relaxed text-slate-800 sm:text-sm">
                          &ldquo;Ada Pak, yang bisa kita provide: produk A, produk B, dan produk C. Untuk detail daya dan kesesuaian protokolnya nanti saya tanyakan ke PO dulu ya Pak.&rdquo;
                        </p>
                        <p className="mt-1 text-right text-[10px] font-bold text-rose-600">
                          17:45 • Lama ditunggu • Belum ada sitasi &amp; draf
                        </p>
                      </div>
                    )}

                    {storyStep === 4 && (
                      <>
                        <div className="flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-[11px] font-bold text-emerald-800">
                            <Sparkles className="h-3.5 w-3.5" />
                            Upload PDF ke PRISM dari laptop/browser → Selesai 15 detik!
                          </span>
                        </div>
                        <div className="ml-auto max-w-[94%] rounded-2xl rounded-tr-sm border border-blue-200 bg-[#EBF4FF] p-4">
                          <p className="text-xs leading-relaxed text-slate-900 sm:text-sm">
                            &ldquo;Ada Pak! PRISM sudah memetakan dokumen Perusahaan X: kita bisa provide <strong>MANDHALA CMS</strong> (1800W, ±150kg), <strong>CENTRINAV</strong> (100Hz), &amp; <strong>Link ID</strong>. Terlampir draf proposal PDF bersitasi halaman + 2 poin gap untuk konfirmasi PO.&rdquo;
                          </p>
                          <p className="mt-1 text-right text-[10px] font-bold text-[#005CE6]">
                            14:02 ✓✓ • 15 detik • Lengkap Sitasi &amp; Lampiran PDF
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* RIGHT: Context-Aware Interactive Panel */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-md lg:col-span-6">
                  {storyStep === 1 && (
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-[#E11D48]">
                          BABAK 1 • KONDISI DI LAPANGAN
                        </span>
                        <h3 className="mt-2.5 text-xl font-extrabold text-slate-900">
                          Pertanyaan Kritis Datang di Saat Tidak Ideal
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          Calon mitra mengirimkan dokumen spesifikasi teknis untuk menjajaki kolaborasi proyek. Pimpinan butuh jawaban cepat: <strong>&ldquo;Produk PT Len mana saja yang bisa kita provide?&rdquo;</strong>
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-[#F3F4F6] p-4">
                            <p className="text-xs font-bold text-[#005CE6]">Posisi Karyawan</p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              Sedang perjalanan dinas — waktu sempit &amp; tidak sempat membuka banyak file brosur di kantor.
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#F3F4F6] p-4">
                            <p className="text-xs font-bold text-[#E11D48]">Ekspektasi Penanya</p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              Ingin jawaban akurat dan cepat agar momentum komunikasi dengan calon mitra tidak hilang.
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoryStep(2)}
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
                      >
                        Lanjut ke Babak 2: Lihat Hambatan Manual →
                      </button>
                    </div>
                  )}

                  {storyStep === 2 && (
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                          BABAK 2 • BOTTLENECK PROSES MANUAL
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                          Kenapa Karyawan Butuh Berjam-Jam untuk Membalas?
                        </h3>
                        <div className="mt-3 space-y-2.5">
                          {[
                            { t: '1. Membaca 48 halaman dokumen spek di perjalanan', s: '~45 mnt' },
                            { t: '2. Membuka & membandingkan 7+ file brosur produk PT Len', s: '~60 mnt' },
                            { t: '3. Memastikan kecocokan alias (NDDU / AXYS-CMS / TDL)', s: '~30 mnt' },
                            { t: '4. Menunggu konfirmasi detail teknis dari PO', s: '~90+ mnt' },
                          ].map((row) => (
                            <div
                              key={row.t}
                              className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-xs"
                            >
                              <span className="font-semibold text-slate-800">{row.t}</span>
                              <span className="shrink-0 rounded bg-amber-200/70 px-2 py-0.5 font-mono font-bold text-amber-900">
                                {row.s}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoryStep(3)}
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
                      >
                        Lanjut ke Babak 3: Lihat Hasil Akhir Manual →
                      </button>
                    </div>
                  )}

                  {storyStep === 3 && (
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-[#E11D48]">
                          BABAK 3 • DAMPAK BISNIS
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                          Jawaban Baru Keluar Sore — Masih Rentan Terlewat
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          Meski akhirnya karyawan bisa membalas <em>&ldquo;Ada Pak, produk A, B, C&rdquo;</em>, proses manual meninggalkan 3 risiko nyata:
                        </p>
                        <div className="mt-3 space-y-2.5">
                          {[
                            'Penanya & calon mitra menunggu lama (hampir 4 jam).',
                            'Produk pendukung lintas divisi sering terlewat dari ingatan.',
                            'Belum ada sitasi halaman brosur & belum ada draf proposal tertulis.',
                          ].map((r) => (
                            <div
                              key={r}
                              className="flex items-start gap-2.5 rounded-xl bg-rose-50/70 p-3 text-xs font-semibold text-slate-800"
                            >
                              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                              <span>{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={runStoryPrismSim}
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-[#005CE6] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0047B3]"
                      >
                        <Play className="h-4 w-4" />
                        Babak 4: Simulasikan Jika Pakai PRISM Sekarang! →
                      </button>
                    </div>
                  )}

                  {storyStep === 4 && (
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="inline-block rounded-full bg-[#EBF4FF] px-3 py-1 text-[11px] font-bold text-[#005CE6]">
                            BABAK 4 • SIMULASI DENGAN PRISM
                          </span>
                          <button
                            type="button"
                            onClick={runStoryPrismSim}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#005CE6] hover:underline"
                          >
                            <RefreshCw className="h-3 w-3" />
                            Ulangi Simulasi
                          </button>
                        </div>

                        <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                          Upload PDF → Rekomendasi &amp; Sitasi Siap dalam 15 Detik
                        </h3>

                        {simRunning ? (
                          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-blue-200 bg-[#EBF4FF] p-7 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-[#005CE6]" />
                            <p className="mt-2.5 text-sm font-bold text-[#005CE6]">
                              PRISM mengekstrak Spek_Teknis_Perusahaan_X.pdf...
                            </p>
                            <p className="mt-1 text-xs text-slate-600">
                              Mencocokkan 76 chunks pgvector &amp; memverifikasi sitasi brosur
                            </p>
                          </div>
                        ) : (
                          <div className="mt-3 space-y-2.5">
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { p: 'MANDHALA CMS', s: 'MATCH', info: '1800W • ±150kg' },
                                { p: 'CENTRINAV', s: 'MATCH', info: '100 Hz • 32 Port' },
                                { p: 'Link ID', s: 'MATCH', info: 'TDL Anti-Embargo' },
                              ].map((m) => (
                                <div
                                  key={m.p}
                                  className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5"
                                >
                                  <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                    {m.s}
                                  </span>
                                  <p className="mt-1 text-xs font-extrabold text-slate-900">
                                    {m.p}
                                  </p>
                                  <p className="text-[10px] text-slate-600">{m.info}</p>
                                </div>
                              ))}
                            </div>

                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                              <strong>Technical Gap Otomatis:</strong> Detail bit-rate &amp; enkripsi Link ID belum ada di brosur → siap dikonfirmasi ke PO.
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700">
                              <strong>Sitasi Lampiran:</strong> <code>CMS Eng Ver.pdf (Hal. 1)</code> • <code>NDDU Eng Ver.pdf (Hal. 1)</code> • <code>TDL Eng Ver_update.pdf (Hal. 1)</code>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between rounded-xl bg-[#005CE6] px-4 py-2.5 text-white">
                        <span className="text-xs font-bold">
                          Dari 3 jam 43 menit → jadi 15 detik + draf PDF/PPTX siap kirim!
                        </span>
                        <button
                          type="button"
                          onClick={goNext}
                          className="shrink-0 rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-[#005CE6]"
                        >
                          Lanjut →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Visual Time Comparison Meter (Zero empty space!) */}
              <div className="grid shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-2.5 shadow-2xs md:grid-cols-12">
                <div className="md:col-span-6">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-rose-700">Proses Manual di Perjalanan Dinas</span>
                    <span className="font-mono text-rose-700">~223 menit (3 jam 43 mnt)</span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-full rounded-full bg-[#E11D48]" />
                  </div>
                </div>
                <div className="md:col-span-6">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-[#005CE6]">Dengan PRISM (Upload PDF → RAG)</span>
                    <span className="font-mono text-emerald-700">~15 detik (99,8% lebih cepat)</span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[4%] min-w-[14px] rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 3 — ② AKAR MASALAH + BRIDGE BANNER + ALIAS TESTER         */}
          {/* =============================================================== */}
          {slide === 3 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Analisis Kebutuhan',
                'Tantangan Katalog & Presales Saat Ini',
                2,
                'Tiga Akar Masalah dari Audit 7 Brosur Sampel PT Len',
                'Temuan empiris langsung dari katalog produk PT Len — klik chip di bagian bawah untuk menguji resolusi alias otomatis:',
                ['Kesenjangan Bahasa', 'PO Bottleneck', 'Naming Drift']
              )}

              {/* Top 3 Stretched Evidence Cards (No empty void below!) */}
              <div className="grid flex-1 gap-4 md:grid-cols-3">
                {[
                  {
                    title: '1. Kesenjangan Bahasa',
                    col: 'border-t-[#005CE6]',
                    soft: 'bg-[#EBF4FF] text-[#005CE6]',
                    stat: '4–5 Produk / Misi',
                    text: 'Klien meminta kebutuhan misi (“patroli maritim terpadu”), sedangkan brosur menjabarkan protokol teknis terpisah (OTHT, ARQ, BLOS, NMEA-0183).',
                    proof: 'Butuh pencocokan semantik agar paket produk pendukung tidak terlewat.',
                  },
                  {
                    title: '2. PO Bottleneck & Minim Angka',
                    col: 'border-t-amber-500',
                    soft: 'bg-amber-50 text-amber-800',
                    stat: '9 dari 17 Produk Minim Angka',
                    text: 'Brosur seperti AXYS-ISR, AXYS-MS, Link ID, & OMNICOM-GB belum memuat angka daya, berat, dan dimensi sehingga pertanyaan menumpuk ke PO.',
                    proof: 'Pengetahuan teknis banyak tersimpan sebagai tacit knowledge di kepala PO.',
                  },
                  {
                    title: '3. Naming Drift & Risiko Salah Janji',
                    col: 'border-t-[#E11D48]',
                    soft: 'bg-rose-50 text-[#8E1B22]',
                    stat: '3+ Pasang Nama Berbeda',
                    text: 'Penamaan produk berubah antar dokumen brosur dan teks judul grafis rusak saat di-OCR standar, memicu risiko over-promising tanpa sitasi.',
                    proof: 'MANDHALA (MK2) ↔ AXYS-CMS | CENTRINAV ↔ NDDU | OMNICOM-NV ↔ OMNICORE-NV.',
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className={`flex flex-col justify-between rounded-2xl border border-slate-200 border-t-4 bg-white p-5 shadow-2xs ${c.col}`}
                  >
                    <div>
                      <span className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-extrabold ${c.soft}`}>
                        {c.stat}
                      </span>
                      <h3 className="mt-2.5 text-base font-extrabold text-slate-900 sm:text-lg">
                        {c.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {c.text}
                      </p>
                    </div>
                    <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs font-semibold text-slate-700 border border-slate-100">
                      {c.proof}
                    </div>
                  </div>
                ))}
              </div>

              {/* Middle Visual Data Pipeline Bridge Strip */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl bg-[#005CE6] px-5 py-2.5 text-xs font-bold text-white">
                <span>Solusi PRISM (ISO 8000):</span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/15 px-2.5 py-1">7 PDF Brosur (28 Hal)</span>
                  <span>→</span>
                  <span className="rounded bg-white/15 px-2.5 py-1">OCR Bersih + Konteks Diagram</span>
                  <span>→</span>
                  <span className="rounded bg-white/15 px-2.5 py-1">Canonical Alias Registry</span>
                  <span>→</span>
                  <span className="rounded bg-[#E11D48] px-2.5 py-1">76 Vector Chunks (pgvector)</span>
                </div>
              </div>

              {/* Bottom Interactive Alias & Data Audit Inspector */}
              <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <p className="text-xs font-extrabold text-slate-900">
                    Inspektor Interaktif — Klik Istilah Lama / Alias untuk Cek Resolusi PRISM:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ALIAS_TEST_ITEMS.map((item, idx) => (
                      <button
                        key={item.raw}
                        type="button"
                        onClick={() => setSelectedAliasIdx(idx)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          selectedAliasIdx === idx
                            ? 'bg-[#E11D48] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {item.raw}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid items-center gap-3 md:grid-cols-12">
                  <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 md:col-span-3">
                    <p className="text-[10px] font-bold uppercase text-rose-700">Istilah di Brosur</p>
                    <p className="text-sm font-black text-[#8E1B22]">
                      {ALIAS_TEST_ITEMS[selectedAliasIdx].raw}
                    </p>
                  </div>
                  <div className="flex justify-center text-xl font-black text-[#005CE6] md:col-span-1">
                    →
                  </div>
                  <div className="rounded-xl bg-[#EBF4FF] px-3.5 py-2.5 md:col-span-4">
                    <p className="text-[10px] font-bold uppercase text-[#005CE6]">Produk Kanonikal PRISM</p>
                    <p className="text-sm font-black text-slate-900">
                      {ALIAS_TEST_ITEMS[selectedAliasIdx].canonical}
                    </p>
                    <p className="text-[11px] font-semibold text-[#005CE6]">
                      {ALIAS_TEST_ITEMS[selectedAliasIdx].status}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 md:col-span-4">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Catatan Data Clean</p>
                    <p className="text-xs leading-snug text-slate-700">
                      {ALIAS_TEST_ITEMS[selectedAliasIdx].note}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 4 — ③ HERO 3-SCREEN INTERACTIVE LAPTOP (STAGE-FILLING!)   */}
          {/* =============================================================== */}
          {slide === 4 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Demo Prototipe',
                'Aplikasi PRISM — PT Len Industri',
                3,
                'Antarmuka Terpadu ala Portal Leno',
                'Klik salah satu kartu fitur di bawah (atau layar kiri/kanan) untuk mengganti tampilan langsung di dalam laptop:'
              )}

              {/* Big 3-Screen Composition Filling the Middle! */}
              <div className="relative flex flex-1 items-center justify-center">
                <button
                  type="button"
                  onClick={() => setActiveViewIdx((i) => (i + 1) % APP_VIEWS.length)}
                  className="hidden w-[34%] -mr-14 rounded-xl border border-slate-200 bg-white p-1.5 opacity-90 shadow-lg transition hover:opacity-100 hover:scale-[1.02] lg:block"
                  title="Klik untuk tampilkan di laptop utama"
                >
                  <img
                    src={APP_VIEWS[(activeViewIdx + 1) % APP_VIEWS.length].img}
                    alt="Layar Kiri"
                    className="w-full rounded-lg object-cover"
                  />
                </button>

                <div className="relative z-10 w-full max-w-[740px]">
                  <div className="rounded-t-2xl border-[10px] border-slate-800 bg-slate-800 shadow-2xl">
                    <div className="mb-1 flex justify-center">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
                    </div>
                    <img
                      src={APP_VIEWS[activeViewIdx].img}
                      alt={APP_VIEWS[activeViewIdx].label}
                      className="w-full rounded-sm object-cover"
                    />
                  </div>
                  <div className="mx-[-4%] h-3.5 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400 shadow-md">
                    <div className="mx-auto h-1 w-24 rounded-b-md bg-slate-500/70" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveViewIdx((i) => (i + 2) % APP_VIEWS.length)}
                  className="hidden w-[34%] -ml-14 rounded-xl border border-slate-200 bg-white p-1.5 opacity-90 shadow-lg transition hover:opacity-100 hover:scale-[1.02] lg:block"
                  title="Klik untuk tampilkan di laptop utama"
                >
                  <img
                    src={APP_VIEWS[(activeViewIdx + 2) % APP_VIEWS.length].img}
                    alt="Layar Kanan"
                    className="w-full rounded-lg object-cover"
                  />
                </button>
              </div>

              {/* Bottom 4-Card Interactive Module Selector */}
              <div className="grid shrink-0 grid-cols-2 gap-2.5 lg:grid-cols-4">
                {APP_VIEWS.map((v, idx) => {
                  const active = activeViewIdx === idx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setActiveViewIdx(idx)}
                      className={`rounded-xl border px-4 py-3 text-left transition ${
                        active
                          ? 'border-[#E11D48] bg-[#E11D48] text-white shadow-md'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-[#005CE6]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-extrabold">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            active ? 'bg-white' : 'bg-[#E11D48]'
                          }`}
                        />
                        {v.label}
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-snug ${
                          active ? 'text-rose-100' : 'text-slate-500'
                        }`}
                      >
                        {v.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 5 — ④ LIVE DEMO TNI AL (FULL-STAGE + LIVE n8n QUERY!)     */}
          {/* =============================================================== */}
          {slide === 5 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Live Demo Showcase',
                'Skenario Multi-Produk Pertahanan TNI AL',
                4,
                'Rekomendasi Paket Solusi, Sitasi Wajib & Anti-Halusinasi',
                'Lihat screenshot hasil live, jalankan query n8n secara real-time di dalam slide ini, atau langsung masuk ke aplikasi PRISM:',
                ['AXYS-MS & DID 3.11', 'Link ID', 'Technical Gaps', 'Save PDF & PPTX']
              )}

              <div className="grid flex-1 items-stretch gap-4 lg:grid-cols-12">
                {/* Left 8 Cols: Full-Height Tabbed Real Screenshot OR Real Live n8n Query */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-8">
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2">
                    <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
                      <button
                        type="button"
                        onClick={() => setDemoTab('preview')}
                        className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                          demoTab === 'preview'
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600'
                        }`}
                      >
                        Screenshot Hasil Live
                      </button>
                      <button
                        type="button"
                        onClick={() => setDemoTab('live')}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                          demoTab === 'live'
                            ? 'bg-[#005CE6] text-white shadow-2xs'
                            : 'text-slate-600'
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5" />
                        Tes Live n8n di Slide Ini
                      </button>
                    </div>

                    {demoTab === 'live' && (
                      <button
                        type="button"
                        disabled={liveLoading}
                        onClick={runLiveSlideQuery}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D48] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                      >
                        {liveLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        {liveLoading ? 'Memanggil n8n...' : 'Jalankan Query TNI AL'}
                      </button>
                    )}
                  </div>

                  {demoTab === 'preview' ? (
                    <div className="flex flex-1 items-center justify-center bg-white p-2">
                      <img
                        src="/deck/shot-live-result.png"
                        alt="Hasil Live Analisis PRISM TNI AL"
                        className="h-full max-h-[470px] w-full rounded-lg object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-xs">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="text-[10px] font-bold uppercase text-slate-500">
                          Prompt Skenario TNI AL (Dikirim ke n8n WF-2):
                        </p>
                        <p className="mt-1 font-medium text-slate-800">
                          &ldquo;{TNI_AL_LIVE_PROMPT}&rdquo;
                        </p>
                      </div>

                      {liveLoading && (
                        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                          <Loader2 className="h-8 w-8 animate-spin text-[#005CE6]" />
                          <p className="mt-2 font-bold text-[#005CE6]">
                            Menghubungi n8n WF-2 + pgvector + Gemini...
                          </p>
                        </div>
                      )}

                      {liveError && (
                        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-700">
                          {liveError}
                        </div>
                      )}

                      {!liveLoading && !liveResult && !liveError && (
                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-8 text-center">
                          <Sparkles className="h-8 w-8 text-[#005CE6]" />
                          <p className="mt-2 text-sm font-bold text-slate-800">
                            Siap Menjalankan Query Real-Time ke n8n!
                          </p>
                          <p className="mt-1 max-w-md text-xs text-slate-500">
                            Klik tombol merah <strong>&ldquo;Jalankan Query TNI AL&rdquo;</strong> di kanan atas untuk melihat AI menjawab langsung di hadapan audiens.
                          </p>
                        </div>
                      )}

                      {liveResult && !liveLoading && (
                        <div className="space-y-2.5">
                          <div className="rounded-lg border border-blue-200 bg-[#EBF4FF] p-3 text-slate-800">
                            <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-[#005CE6]">
                              <span>RINGKASAN LIVE PRISM AI</span>
                              {liveResult.latency_ms && (
                                <span>{(liveResult.latency_ms / 1000).toFixed(1)} detik</span>
                              )}
                            </div>
                            <p className="leading-relaxed">{liveResult.summary}</p>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-3">
                            {liveResult.recommended_products.slice(0, 6).map((p, i) => (
                              <div
                                key={`${p.name}-${i}`}
                                className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-bold text-slate-900">{p.name}</span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                      p.fit_status === 'MATCH'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {p.fit_status}
                                  </span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                                  {p.role}
                                </p>
                              </div>
                            ))}
                          </div>

                          {liveResult.technical_gaps.length > 0 && (
                            <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-amber-900">
                              <p className="font-bold">Technical Gaps ({liveResult.technical_gaps.length}):</p>
                              <p className="mt-0.5">{liveResult.technical_gaps[0]}</p>
                            </div>
                          )}

                          {liveResult.citations.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {liveResult.citations.slice(0, 4).map((c, i) => (
                                <span
                                  key={`${c.source_file}-${i}`}
                                  className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800"
                                >
                                  <BookOpen className="h-3 w-3" />
                                  {c.source_file} (Hal. {c.page})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right 4 Cols: Stretched Equal-Height Callouts + CTA */}
                <div className="flex flex-col justify-between gap-2.5 lg:col-span-4">
                  {[
                    {
                      border: 'border-l-emerald-600',
                      title: '1. Paket Solusi Lintas Produk',
                      text: 'Mengombinasikan AXYS-MS, DID 3.11, Link ID, MANDHALA CMS, CENTRINAV, & OMNICOM-NV dalam satu paket terpadu.',
                    },
                    {
                      border: 'border-l-amber-500',
                      title: '2. Sitasi Wajib & Jujur soal Gap',
                      text: 'Setiap klaim menyertakan file & halaman brosur sumber; angka yang belum ada otomatis masuk kotak Technical Gaps untuk PO.',
                    },
                    {
                      border: 'border-l-[#E11D48]',
                      title: '3. 1 Klik Save PDF & Save PPTX',
                      text: 'Hasil langsung masuk halaman Riwayat Analisis dan bisa diunduh sebagai proposal PDF A4 maupun dek PowerPoint 5 slide.',
                    },
                  ].map((c) => (
                    <div
                      key={c.title}
                      className={`flex flex-1 flex-col justify-center rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-2xs ${c.border}`}
                    >
                      <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {c.text}
                      </p>
                    </div>
                  ))}

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={runLiveSlideQuery}
                      disabled={liveLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#005CE6] bg-white px-4 py-2.5 text-xs font-extrabold text-[#005CE6] transition hover:bg-[#EBF4FF]"
                    >
                      <Zap className="h-4 w-4" />
                      Jalankan Live RAG di Slide Ini
                    </button>
                    <button
                      type="button"
                      onClick={() => onLaunchLiveDemo(5)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-rose-700"
                    >
                      <Sparkles className="h-4 w-4" />
                      Masuk Live App PRISM Penuh →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 6 — ⑤ ROLE-BASED PERMISSION MATRIX + TRAINING PIPELINE    */}
          {/* =============================================================== */}
          {slide === 6 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Pengelolaan Basis Pengetahuan',
                'Training Bahan RAG Langsung dari Aplikasi',
                5,
                'Akses Berbasis Peran & Pengayaan Tacit Knowledge PO',
                'Klik 3 role di kanan untuk menguji matriks hak akses — PM & Admin bisa langsung melatih dokumen baru ke n8n WF-3:',
                ['7 Brosur DEFEND ID 2025', '17 Produk', '76 Vector Chunks', 'n8n WF-3 Live']
              )}

              <div className="grid flex-1 items-stretch gap-4 lg:grid-cols-12">
                {/* Left Screenshot + WF-3 Visual Pipeline Strip */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3 shadow-md lg:col-span-7">
                  <div className="flex flex-1 items-center justify-center">
                    <img
                      src="/deck/shot-training-pm.png"
                      alt="Halaman Training Bahan RAG"
                      className="max-h-[410px] w-full rounded-xl object-contain"
                    />
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {[
                      { s: '1. Ekstrak di Browser', d: 'PDF / DOCX / Tacit Notes' },
                      { s: '2. n8n WF-3 Chunking', d: 'Split 1200 chars + Metadata' },
                      { s: '3. Embed ke pgvector', d: 'Langsung dicari oleh WF-2!' },
                    ].map((pipe) => (
                      <div
                        key={pipe.s}
                        className="rounded-lg bg-[#EBF4FF] px-3 py-2 text-center"
                      >
                        <p className="text-[11px] font-extrabold text-[#005CE6]">{pipe.s}</p>
                        <p className="text-[10px] text-slate-600">{pipe.d}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Role Matrix + Product Collage */}
                <div className="flex flex-col justify-between gap-3 lg:col-span-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Klik Role untuk Uji Matriks Hak Akses
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'marketing', lbl: 'Marketing' },
                          { id: 'pm', lbl: 'Product Mgr' },
                          { id: 'admin', lbl: 'Admin' },
                        ] as const
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setPreviewRole(r.id)}
                          className={`rounded-lg py-2 text-xs font-bold transition ${
                            previewRole === r.id
                              ? 'bg-[#005CE6] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {r.lbl}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 space-y-2">
                      {[
                        { perm: 'Cari Solusi AI & Upload MoM', ok: true },
                        { perm: 'Katalog 17 Produk & Export PDF/PPTX', ok: true },
                        { perm: 'Upload Brosur Baru & Tacit Knowledge (WF-3)', ok: previewRole !== 'marketing' },
                        { perm: 'Dashboard Status Indeks Chunks & Endpoint', ok: previewRole === 'admin' },
                      ].map((row) => (
                        <div
                          key={row.perm}
                          className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                            row.ok
                              ? 'bg-emerald-50 text-emerald-900'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <span>{row.perm}</span>
                          {row.ok ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-slate-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
                    <img
                      src="/deck/len-products-collage.png"
                      alt="Portofolio Produk PT Len"
                      className="max-h-40 w-auto object-contain"
                    />
                    <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-500">
                      Seluruh 17 produk Electronic System PT Len + registri alias terindeks bersih
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 7 — ⑥ PROPORTIONAL 4-ROW ARCHITECTURE INSPECTOR           */}
          {/* =============================================================== */}
          {slide === 7 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Arsitektur Sistem & Keamanan',
                'Tech Stack Prototipe vs Rekomendasi Enterprise & Aman',
                6,
                'Transparansi Arsitektur Saat Ini & Peta Jalan Standar Pertahanan',
                'Klik tiap baris layer di bawah untuk melihat acuan standar keamanan & kepatuhan internasionalnya:',
                ['Prototipe Apa Adanya', 'Target On-Premise PT Len', 'Private LLM', 'ISO 27001 & OWASP ASVS']
              )}

              {/* Column Header Strip */}
              <div className="hidden shrink-0 grid-cols-12 gap-3 px-2 text-xs font-extrabold uppercase tracking-wider lg:grid">
                <div className="col-span-2 text-slate-500">Layer Sistem</div>
                <div className="col-span-5 text-[#005CE6]">
                  Prototipe Saat Ini (Apa Adanya — Demo)
                </div>
                <div className="col-span-5 text-[#8E1B22]">
                  Target Enterprise &amp; Aman (Produksi Pertahanan)
                </div>
              </div>

              {/* 4 Equal-Height Stretched Rows Filling Center! */}
              <div className="grid flex-1 grid-rows-4 gap-2.5">
                {ARCH_LAYERS.map((layer, idx) => {
                  const active = selectedLayerIdx === idx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setSelectedLayerIdx(idx)}
                      className={`grid items-center gap-3 rounded-xl border px-4 py-3 text-left transition lg:grid-cols-12 ${
                        active
                          ? 'border-[#005CE6] bg-white shadow-md ring-1 ring-[#005CE6]'
                          : 'border-slate-200 bg-white/95 hover:border-slate-300'
                      }`}
                    >
                      <div className="lg:col-span-2">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-extrabold ${
                            active
                              ? 'bg-[#005CE6] text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {layer.label}
                        </span>
                      </div>
                      <div className="flex h-full items-center rounded-lg bg-[#F3F4F6] px-3.5 py-2 text-xs leading-relaxed text-slate-700 lg:col-span-5">
                        {layer.proto}
                      </div>
                      <div className="flex h-full items-center rounded-lg bg-rose-50/80 px-3.5 py-2 text-xs leading-relaxed font-medium text-slate-900 lg:col-span-5">
                        {layer.enterprise}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Compliance & Security Bar */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl bg-[#262A30] px-5 py-3 text-white">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div className="text-xs">
                    <span className="font-bold text-emerald-300">
                      Acuan Standar ({ARCH_LAYERS[selectedLayerIdx].label}):{' '}
                    </span>
                    <span className="text-slate-200">
                      {ARCH_LAYERS[selectedLayerIdx].standards}
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-amber-300">
                  Prototipe saat ini khusus brosur non-rahasia
                </span>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 8 — ⑦ INTERACTIVE TRACK RECORD PROPOSAL BUILDER           */}
          {/* =============================================================== */}
          {slide === 8 && (
            <div className="flex flex-1 flex-col gap-3">
              {renderLenHeader(
                'Prospek Pengembangan',
                'Integrasi Portofolio & Track Record Proyek',
                7,
                'Dari Sekadar Brosur Teknis ke Bukti Implementasi Nyata',
                'Pilih produk & nyalakan/matikan saklar "Track Record" untuk melihat perbedaan kekuatan isi proposal:',
                ['Installed Base Kapal', 'Bukti Proyek Sukses', 'PO Approval Gate', 'Unmet Demand Log']
              )}

              <div className="grid flex-1 items-stretch gap-4 lg:grid-cols-12">
                {/* Left Interactive Proposal Enrichment Preview */}
                <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md lg:col-span-7">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden">
                    <img
                      src="/deck/naval-bridge.png"
                      alt="Anjungan Kapal Perang"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#E11D48] px-3 py-1 text-[10px] font-bold uppercase text-white">
                        {TRACK_RECORD_SAMPLES[activeTrackIdx].badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIncludeTrackRecord((v) => !v)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold shadow transition ${
                          includeTrackRecord
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {includeTrackRecord ? '✓ Track Record: AKTIF' : '○ Track Record: NONAKTIF'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {TRACK_RECORD_SAMPLES.map((tr, idx) => (
                            <button
                              key={tr.id}
                              type="button"
                              onClick={() => setActiveTrackIdx(idx)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                activeTrackIdx === idx
                                  ? 'bg-[#005CE6] text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {tr.product}
                            </button>
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-slate-500">
                          Daya Meyakinkan Proposal:{' '}
                          <strong className={includeTrackRecord ? 'text-emerald-600' : 'text-amber-600'}>
                            {includeTrackRecord ? '95% (Brosur + Bukti Nyata)' : '55% (Brosur Saja)'}
                          </strong>
                        </span>
                      </div>

                      {/* Visual Proposal Strength Bar */}
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            includeTrackRecord ? 'w-[95%] bg-emerald-500' : 'w-[55%] bg-amber-400'
                          }`}
                        />
                      </div>

                      <div
                        className={`mt-3 rounded-xl border p-4 transition ${
                          includeTrackRecord
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          {includeTrackRecord
                            ? 'Preview Narasi Proposal (Diperkaya Track Record Proyek PT Len):'
                            : 'Preview Narasi Proposal (Hanya dari Brosur Teknis):'}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-900 sm:text-sm">
                          &ldquo;
                          {includeTrackRecord
                            ? TRACK_RECORD_SAMPLES[activeTrackIdx].withTrack
                            : TRACK_RECORD_SAMPLES[activeTrackIdx].withoutTrack}
                          &rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2.5">
                      {TRACK_RECORD_SAMPLES[activeTrackIdx].stats.map((st) => (
                        <div
                          key={st.k}
                          className="rounded-xl bg-[#EBF4FF] px-3 py-2.5 text-center"
                        >
                          <p className="text-[10px] font-bold uppercase text-slate-500">
                            {st.k}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-[#005CE6]">
                            {st.v}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 3 Stretched Strategic Pillars */}
                <div className="flex flex-col gap-3 lg:col-span-5">
                  {[
                    {
                      n: '1',
                      bg: 'bg-[#005CE6]',
                      title: 'Basis Data Portofolio & Installed Base',
                      desc: 'Mencatat di kapal/platform mana saja produk PT Len sudah terpasang dan berapa total unitnya agar draf proposal otomatis dilengkapi bukti lapangan.',
                    },
                    {
                      n: '2',
                      bg: 'bg-[#E11D48]',
                      title: 'PO Approval Gate (DRAFT → PO VERIFIED)',
                      desc: 'Product Owner meninjau rekomendasi & mengisi celah teknis langsung di PRISM sebelum status watermark proposal berubah menjadi resmi disetujui.',
                    },
                    {
                      n: '3',
                      bg: 'bg-emerald-600',
                      title: 'Unmet Demand Log untuk Tim R&D',
                      desc: 'Setiap permintaan calon mitra yang belum ada di katalog tercatat otomatis sebagai radar peluang pengembangan produk masa depan.',
                    },
                  ].map((item) => (
                    <div
                      key={item.n}
                      className="flex flex-1 items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white ${item.bg}`}
                      >
                        {item.n}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* SLIDE 9 — ⑧ STRETCHED ROADMAP & EXECUTIVE CLOSING               */}
          {/* =============================================================== */}
          {slide === 9 && (
            <div className="flex flex-1 flex-col gap-3.5">
              {renderLenHeader(
                'Penutup & Tindak Lanjut',
                'Roadmap Menuju Implementasi PT Len',
                8,
                'Tiga Tahap Kolaborasi Berikutnya',
                'Klik tiap tahap untuk menyorot fokus luaran utamanya sebelum kita masuk ke sesi tanya jawab & live demo:',
                ['Pengayaan Data PO', 'Pilot Proyek Nyata', 'Enterprise On-Premise']
              )}

              <div className="grid flex-1 gap-4 md:grid-cols-3">
                {[
                  {
                    tag: 'TAHAP 1 • JANGKA PENDEK',
                    col: 'bg-[#005CE6]',
                    ring: 'ring-[#005CE6]',
                    title: 'Pengayaan Data & Track Record',
                    target: 'Luaran: Knowledge Base Kaya Angka & Bukti Proyek',
                    items: [
                      'Melengkapi tacit knowledge spesifikasi (daya, bobot, dimensi) bersama Product Owner',
                      'Menambahkan data portofolio proyek & jumlah kapal/unit terpasang (Link ID, CMS, CENTRINAV)',
                      'Sinkronisasi pelatihan dokumen rutin melalui WF-3 dari UI',
                    ],
                  },
                  {
                    tag: 'TAHAP 2 • VALIDASI LAPANGAN',
                    col: 'bg-[#E11D48]',
                    ring: 'ring-[#E11D48]',
                    title: 'Pilot pada Proyek Nyata Marketing',
                    target: 'Luaran: Validasi Akurasi & Efisiensi Waktu Respon',
                    items: [
                      'Uji coba langsung pada 1–2 peluang proyek / dokumen spek mitra aktif',
                      'Aktivasi alur persetujuan PO (watermark DRAFT → PO VERIFIED)',
                      'Pencatatan otomatis kebutuhan baru ke Unmet Demand Log untuk R&D',
                    ],
                  },
                  {
                    tag: 'TAHAP 3 • SKALA PERUSAHAAN',
                    col: 'bg-emerald-600',
                    ring: 'ring-emerald-600',
                    title: 'Deploy Enterprise On-Premise',
                    target: 'Luaran: Kedaulatan Data 100% di Jaringan PT Len',
                    items: [
                      'Migrasi ke server On-Premise / Private VPC PT Len dengan Self-Hosted LLM',
                      'Integrasi SSO Leno (OIDC/LDAP), MFA, & RBAC penuh',
                      'Audit keamanan mengacu ISO 27001, OWASP ASVS L2, ISO 8000, & ISO 27701',
                    ],
                  },
                ].map((ph, idx) => {
                  const active = activePhase === idx;
                  return (
                    <button
                      key={ph.tag}
                      type="button"
                      onClick={() => setActivePhase(idx)}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 text-left transition ${
                        active
                          ? `border-transparent ring-2 shadow-lg ${ph.ring}`
                          : 'border-slate-200 shadow-2xs hover:shadow-md'
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold text-white ${ph.col}`}
                        >
                          {ph.tag}
                        </span>
                        <h3 className="mt-3 text-base font-extrabold text-slate-900 sm:text-lg">
                          {ph.title}
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {ph.items.map((it) => (
                            <li key={it} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#005CE6]" />
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-4 rounded-lg bg-[#F3F4F6] px-3.5 py-2.5 text-xs font-bold text-slate-700">
                        {ph.target}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Closing CTA Banner */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#005CE6] bg-white px-6 py-4 shadow-sm">
                <div>
                  <h3 className="text-lg font-extrabold text-[#005CE6] sm:text-xl">
                    Terima Kasih — Mari Lanjutkan ke Sesi Live Demo Aplikasi PRISM!
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                    PRISM • Product Recommendation &amp; Intelligence for Solution Matching • PT Len Industri (Persero)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onLaunchLiveDemo(9)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#E11D48] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
                  >
                    <Sparkles className="h-4 w-4" />
                    Buka Live App PRISM →
                  </button>
                  <img
                    src="/deck/logo-defend-len.png"
                    alt="DEFEND ID | Len"
                    className="hidden h-10 w-auto object-contain sm:block"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM DARK CORPORATE FOOTER BAR ("Strong, Independent, Competitive") */}
      <footer className="relative z-10 flex h-11 shrink-0 items-center justify-between bg-[#262A30] px-5 text-white sm:px-8">
        <span className="text-xs italic tracking-wide text-slate-200 sm:text-sm">
          Strong, Independent, Competitive
        </span>

        {/* Center Presenter Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={slide === 1}
            onClick={goPrev}
            className="rounded-md p-1.5 text-slate-200 transition hover:bg-white/10 disabled:opacity-30"
            title="Slide sebelumnya (←)"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-1 md:flex">
            {Array.from({ length: TOTAL_SLIDES }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSlide(n)}
                className={`h-2 rounded-full transition-all ${
                  slide === n
                    ? 'w-6 bg-[#E11D48]'
                    : 'w-2 bg-slate-500 hover:bg-slate-300'
                }`}
                title={SLIDE_TITLES[n - 1]}
              />
            ))}
          </div>

          <span className="px-2 text-xs font-bold tabular-nums text-white">
            {slide} / {TOTAL_SLIDES}
          </span>

          <button
            type="button"
            disabled={slide === TOTAL_SLIDES}
            onClick={goNext}
            className="rounded-md p-1.5 text-slate-200 transition hover:bg-white/10 disabled:opacity-30"
            title="Slide berikutnya (→ / Space)"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-white/20" />

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className="rounded-md p-1.5 text-slate-200 transition hover:bg-white/10"
            title="Daftar semua slide (G)"
          >
            <Grid className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-md p-1.5 text-slate-200 transition hover:bg-white/10"
            title="Layar penuh (F)"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Right Quick Jump to Live App */}
        <button
          type="button"
          onClick={() => onLaunchLiveDemo(slide)}
          className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#E11D48]"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Live App</span>
        </button>
      </footer>

      {/* SLIDE OVERVIEW GRID MODAL (Shortcut: G) */}
      {showGrid && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-xs"
          onClick={() => setShowGrid(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Daftar Slide Presentasi PRISM (9 Slide)
                </h3>
                <p className="text-xs text-slate-500">
                  Shortcut keyboard: ← / → ganti slide • F layar penuh • G daftar slide
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGrid(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {SLIDE_TITLES.map((title, idx) => {
                const n = idx + 1;
                const active = slide === n;
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() => {
                      setSlide(n);
                      setShowGrid(false);
                    }}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-[#E11D48] bg-rose-50 ring-1 ring-[#E11D48]'
                        : 'border-slate-200 bg-slate-50 hover:border-[#005CE6] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${
                        active ? 'bg-[#E11D48]' : 'bg-[#005CE6]'
                      }`}
                    >
                      {n}
                    </span>
                    <p className="mt-2 text-xs font-bold text-slate-900">
                      {title.replace(/^\d+\.\s*/, '')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
