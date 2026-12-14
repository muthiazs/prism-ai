import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  Database,
  FileText,
  FileUp,
  History,
  Home,
  Info,
  Layers,
  Loader2,
  Menu,
  Moon,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogProduct,
  ProductCategory,
} from './data/products';
import {
  ChatTurn,
  FitStatus,
  PRESET_PROMPTS,
  queryPrismRag,
} from './lib/api';
import { ExtractedDocument, extractTextFromFile } from './lib/docParser';

const STORAGE_KEY = 'prism_ai_leno_history_v1';
const THEME_KEY = 'prism_ai_leno_theme_v1';

const CATEGORIES: Array<'Semua' | ProductCategory> = [
  'Semua',
  'Command & Control',
  'UAV & Avionics',
  'Communications',
  'Naval & Navigation',
  'Intelligence & Civil',
];

function getSessionId(): string {
  const existing = sessionStorage.getItem('prism_demo_session_id');
  if (existing) return existing;
  const fresh = `leno-demo-${Date.now().toString(36)}`;
  sessionStorage.setItem('prism_demo_session_id', fresh);
  return fresh;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 19) return 'Selamat Sore';
  return 'Selamat Malam';
}

function getFitBadgeClass(status: FitStatus | string, dark: boolean): string {
  const norm = String(status || '').toUpperCase();
  if (norm === 'MATCH') {
    return dark
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (norm === 'PARTIAL') {
    return dark
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
      : 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return dark
    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
    : 'bg-rose-50 text-rose-700 border-rose-200';
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? saved === 'dark' : false; // Default Light Mode (merah PT Len), toggleable ke Dark Mode (biru navy)
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState<'catalog' | 'matcher' | 'history'>('catalog');

  // Catalog filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);

  // MoM Upload & RAG Matcher states
  const [uploadedDoc, setUploadedDoc] = useState<ExtractedDocument | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const [turns, setTurns] = useState<ChatTurn[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ChatTurn[]) : [];
    } catch {
      return [];
    }
  });

  const catalogSectionRef = useRef<HTMLElement | null>(null);
  const matcherSectionRef = useRef<HTMLElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(turns));
    } catch {
      // Ignore quota errors
    }
  }, [turns]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      const matchCat =
        selectedCategory === 'Semua' || p.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.aliases.some((a) => a.toLowerCase().includes(q)) ||
        p.domains.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  async function handleFileSelected(file: File | null | undefined) {
    if (!file) return;
    setUploadError(null);
    setIsParsingFile(true);
    try {
      const extracted = await extractTextFromFile(file);
      setUploadedDoc(extracted);
      if (!prompt.trim()) {
        setPrompt(
          `Berdasarkan dokumen MoM "${extracted.fileName}", rekomendasikan produk atau paket kombinasi PT Len yang paling sesuai lengkap dengan sitasi halaman dan jelaskan celah spesifikasinya (technical gaps).`
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Gagal membaca file dokumen.'
      );
    } finally {
      setIsParsingFile(false);
    }
  }

  async function handleAnalyze(customPrompt?: string) {
    const userInstruction = (customPrompt ?? prompt).trim();
    if (!userInstruction && !uploadedDoc) return;
    if (isLoading) return;

    setErrorMsg(null);
    setIsLoading(true);

    let combinedPrompt = userInstruction;
    let displayPrompt = userInstruction;

    if (!customPrompt && uploadedDoc) {
      // Limit document excerpt to 12,000 chars so embedding & LLM stay crisp & fast
      const truncatedText =
        uploadedDoc.text.length > 12000
          ? `${uploadedDoc.text.slice(0, 12000)}\n...(dipotong untuk ringkasan demo)`
          : uploadedDoc.text;

      combinedPrompt = `INSTRUKSI USER:\n${
        userInstruction ||
        'Analisis kebutuhan dalam dokumen MoM berikut dan rekomendasikan produk PT Len yang paling sesuai beserta technical gaps.'
      }\n\nISI DOKUMEN MOM (${uploadedDoc.fileName}):\n${truncatedText}`;

      displayPrompt = `[Dokumen: ${uploadedDoc.fileName}] ${
        userInstruction || 'Analisis kecocokan produk PT Len dari dokumen MoM.'
      }`;
    }

    try {
      const response = await queryPrismRag(combinedPrompt, getSessionId());
      const newTurn: ChatTurn = {
        id: `turn-${Date.now()}`,
        prompt: displayPrompt,
        createdAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        response,
      };
      setTurns((prev) => [newTurn, ...prev]);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke workflow n8n RAG.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleAskAboutProduct(product: CatalogProduct) {
    setSelectedProduct(null);
    setActiveNav('matcher');
    setPrompt(
      `Jelaskan kapabilitas utama, spesifikasi teknis, dan rekomendasi integrasi lintas produk untuk ${product.name} (${product.subtitle}), serta sebutkan jika ada data spek yang masih perlu dikonfirmasi ke PO.`
    );
    setTimeout(() => {
      matcherSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
  }

  function handleCopyTurn(turn: ChatTurn) {
    const content = [
      `PROMPT:\n${turn.prompt}`,
      `\nRINGKASAN PRISM AI:\n${turn.response.summary}`,
      turn.response.recommended_products.length
        ? `\nREKOMENDASI PRODUK:\n${turn.response.recommended_products
            .map((p) => `- [${p.fit_status}] ${p.name}: ${p.role}`)
            .join('\n')}`
        : '',
      turn.response.technical_gaps.length
        ? `\nTECHNICAL GAPS:\n${turn.response.technical_gaps
            .map((g) => `- ${g}`)
            .join('\n')}`
        : '',
      turn.response.citations.length
        ? `\nSITASI SUMBER:\n${turn.response.citations
            .map((c) => `- ${c.source_file} (Hal. ${c.page}) — ${c.product}: "${c.quote}"`)
            .join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(content);
    setCopiedId(turn.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function jumpToSection(target: 'catalog' | 'matcher' | 'history') {
    setActiveNav(target);
    if (target === 'catalog') {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (target === 'matcher') {
      matcherSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Exact Leno palette tokens
  const t = dark
    ? {
        pageBg: 'bg-[#121A2A] text-slate-100',
        topbar: 'bg-[#153B6B] text-white border-b border-[#1E4B85]',
        sidebar: 'bg-[#07162B] text-slate-300 border-r border-[#152844]',
        sidebarActive: 'bg-[#1B4B82] text-white font-semibold',
        sidebarHover: 'hover:bg-[#102544] hover:text-white',
        card: 'bg-[#1C2538] border-[#2C3850] text-slate-100',
        cardSubtle: 'bg-[#141D2F] border-[#253147]',
        mutedText: 'text-slate-400',
        accentHeader: 'bg-[#2563EB] text-white',
        primaryBtn: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
        pillActive: 'bg-[#1B4B82] text-white border-[#2E66A8]',
        pillIdle: 'bg-[#1C2538] text-slate-300 border-[#2C3850] hover:border-[#3B82F6]',
        inputBg: 'bg-[#141D2F] border-[#2C3850] text-slate-100 placeholder:text-slate-500 focus:border-[#3B82F6]',
        brandFooterText: 'text-white',
      }
    : {
        pageBg: 'bg-[#F3F5F8] text-slate-800',
        topbar: 'bg-[#8E1B22] text-white border-b border-[#77151B]',
        sidebar: 'bg-white text-slate-700 border-r border-slate-200',
        sidebarActive: 'bg-[#F9D6D9] text-[#8E1B22] font-semibold',
        sidebarHover: 'hover:bg-slate-100 hover:text-slate-900',
        card: 'bg-white border-slate-200/90 text-slate-800 shadow-xs',
        cardSubtle: 'bg-slate-50 border-slate-200',
        mutedText: 'text-slate-500',
        accentHeader: 'bg-[#A62128] text-white',
        primaryBtn: 'bg-[#8E1B22] hover:bg-[#77151B] text-white',
        pillActive: 'bg-[#8E1B22] text-white border-[#8E1B22]',
        pillIdle: 'bg-white text-slate-600 border-slate-200 hover:border-[#8E1B22]/50 hover:text-[#8E1B22]',
        inputBg: 'bg-white border-slate-300 text-slate-800 placeholder:text-slate-400 focus:border-[#8E1B22]',
        brandFooterText: 'text-[#8E1B22]',
      };

  return (
    <div className={`flex h-screen w-full overflow-hidden ${t.pageBg}`}>
      {/* LENO-STYLE LEFT SIDEBAR */}
      <aside
        className={`${
          sidebarOpen ? 'w-60' : 'w-0 overflow-hidden border-r-0'
        } flex shrink-0 flex-col transition-all duration-200 ${t.sidebar}`}
      >
        {/* Top Logo Slot (Exact Leno Position) */}
        <div
          className={`flex h-14 items-center gap-2.5 px-5 ${
            dark ? 'border-b border-[#152844]' : 'border-b border-slate-100'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="text-2xl font-extrabold tracking-tight text-[#D92D36]">
              PRISM
            </span>
            <span
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#D92D36] text-[10px] font-bold ${
                dark ? 'text-cyan-300' : 'text-[#8E1B22]'
              }`}
            >
              AI
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 py-3">
          <button
            type="button"
            onClick={() => jumpToSection('catalog')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activeNav === 'catalog' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <Home className="h-4 w-4" />
              Katalog Produk
            </span>
            <span className="text-xs opacity-75">{CATALOG_PRODUCTS.length}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpToSection('matcher')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activeNav === 'matcher' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <FileUp className="h-4 w-4" />
              Upload MoM &amp; AI
            </span>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          </button>

          <button
            type="button"
            onClick={() => jumpToSection('history')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activeNav === 'history' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <History className="h-4 w-4" />
              Riwayat Analisis
            </span>
            <span className="text-xs opacity-75">{turns.length}</span>
          </button>

          <div className="px-5 pt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider opacity-60">
              Kategori Produk
            </p>
            <div className="space-y-0.5">
              {CATEGORIES.filter((c) => c !== 'Semua').map((cat) => {
                const count = CATALOG_PRODUCTS.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      jumpToSection('catalog');
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition ${
                      selectedCategory === cat
                        ? t.sidebarActive
                        : t.sidebarHover
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    <span className="text-[11px] opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom Corporate Co-Branding (Exact Leno Footer: Len | DEFEND ID) */}
        <div
          className={`flex items-center justify-between px-5 py-3.5 ${
            dark ? 'border-t border-[#152844]' : 'border-t border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className={`text-lg font-extrabold tracking-tight ${t.brandFooterText}`}>
              Len
            </span>
            <span className="h-4 w-px bg-current opacity-25" />
            <div className="leading-none">
              <p className={`text-[11px] font-bold tracking-wider ${t.brandFooterText}`}>
                DEFEND ID
              </p>
              <p className="text-[8px] opacity-60">Defence Industry Indonesia</p>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT AREA: TOPBAR + SCROLLABLE CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* LENO-STYLE TOP HEADER BAR */}
        <header className={`flex h-14 shrink-0 items-center justify-between px-5 ${t.topbar}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="rounded-md p-1.5 transition hover:bg-white/15"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-sm font-medium text-white/90 sm:inline">
              PRISM AI — Product Recommendation &amp; Solution Matching
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle (Moon / Sun — Exact Leno Feature) */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full p-2 transition hover:bg-white/15"
              title={dark ? 'Ganti ke Mode Terang (Merah Len)' : 'Ganti ke Mode Gelap (Navy Len)'}
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="rounded-full p-2 transition hover:bg-white/15"
              title="Informasi Sistem RAG"
              aria-label="Info sistem"
            >
              <Info className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => jumpToSection('matcher')}
              className="relative rounded-full p-2 transition hover:bg-white/15"
              title="17 produk terindeks di RAG"
              aria-label="Status katalog"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-1 ring-white/40">
                17
              </span>
            </button>

            <div className="ml-1 flex items-center gap-2.5 border-l border-white/20 pl-3">
              <div className="hidden text-right leading-tight md:block">
                <p className="text-xs font-semibold text-white">PRISM Demo User</p>
                <p className="text-[11px] text-white/75">PT Len Industri • Prototype</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/40">
                <User className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* MAIN SCROLLABLE WORKSPACE */}
        <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* Greeting Row (Exact Leno Style) */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {getGreeting()}, Tim PRISM AI — PT Len Industri.
                </h1>
                <p className={`mt-1 text-sm ${t.mutedText}`}>
                  Jelajahi seluruh katalog produk DEFEND ID 2025 di bawah ini, lalu unggah dokumen MoM atau tulis kebutuhan pelanggan untuk rekomendasi otomatis berbasis RAG.
                </p>
              </div>
              <button
                type="button"
                onClick={() => jumpToSection('matcher')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition ${t.primaryBtn}`}
              >
                <FileUp className="h-4 w-4" />
                Upload MoM &amp; Cari Produk
              </button>
            </div>

            {/* 3 KPI Summary Cards (Exact Leno Top 3-Card Layout) */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className={`rounded-lg border p-5 ${t.card}`}>
                <p className={`text-xs font-medium ${t.mutedText}`}>
                  Total Katalog Produk PT Len
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <Layers className="h-6 w-6 opacity-75" />
                  <span className="text-3xl font-bold">{CATALOG_PRODUCTS.length}</span>
                  <span className={`ml-auto text-xs ${t.mutedText}`}>
                    DEFEND ID 2025
                  </span>
                </div>
              </div>

              <div className={`rounded-lg border p-5 ${t.card}`}>
                <p className={`text-xs font-medium ${t.mutedText}`}>
                  Indeks Vektor RAG (pgvector)
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <Database className="h-6 w-6 opacity-75" />
                  <span className="text-3xl font-bold">76</span>
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    n8n Live
                  </span>
                </div>
              </div>

              <div className={`rounded-lg border p-5 ${t.card}`}>
                <p className={`text-xs font-medium ${t.mutedText}`}>
                  Analisis MoM / Prompt Sesi Ini
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <Cpu className="h-6 w-6 opacity-75" />
                  <span className="text-3xl font-bold">{turns.length}</span>
                  <span className={`ml-auto text-xs ${t.mutedText}`}>
                    Gemini RAG + Sitasi
                  </span>
                </div>
              </div>
            </div>

            {/* ================================================================= */}
            {/* SECTION 1 (FRONT PAGE): KATALOG PRODUK PT LEN (SEMUA 17 PRODUK)  */}
            {/* ================================================================= */}
            <section
              ref={catalogSectionRef}
              className={`rounded-lg border p-5 sm:p-6 ${t.card}`}
            >
              <div className="flex flex-col gap-4 border-b border-current/10 pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-base font-bold sm:text-lg">
                    Katalog Produk PT Len Industri (17 Produk Electronic System)
                  </h2>
                  <p className={`text-xs ${t.mutedText}`}>
                    Klik kartu produk untuk melihat spesifikasi teknis lengkap &amp; sumber halaman brosur, atau klik &ldquo;Tanya AI&rdquo;.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari produk atau alias (NDDU, TDL, CMS)..."
                    className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none transition ${t.inputBg}`}
                  />
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selectedCategory === cat ? t.pillActive : t.pillIdle
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* 17 Products Grid */}
              {filteredProducts.length === 0 ? (
                <div className={`mt-6 rounded-lg border border-dashed p-8 text-center text-sm ${t.cardSubtle} ${t.mutedText}`}>
                  Tidak ada produk yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      className={`group flex flex-col justify-between rounded-lg border p-4 transition hover:shadow-md ${t.cardSubtle}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              dark
                                ? 'bg-[#1B4B82]/50 text-blue-200'
                                : 'bg-[#8E1B22]/10 text-[#8E1B22]'
                            }`}
                          >
                            {product.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-medium ${
                              product.specsAvailable
                                ? 'text-emerald-500'
                                : 'text-amber-500'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.specsAvailable
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                              }`}
                            />
                            {product.specsAvailable ? 'Spek Tersedia' : 'Perlu Info PO'}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-sm font-bold leading-snug">
                          {product.name}
                        </h3>
                        <p className={`text-xs font-medium ${t.mutedText}`}>
                          {product.subtitle}
                        </p>

                        <p className={`mt-2 line-clamp-2 text-xs leading-relaxed ${t.mutedText}`}>
                          {product.summary}
                        </p>

                        {product.aliases.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {product.aliases.slice(0, 3).map((alias) => (
                              <span
                                key={alias}
                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                  dark
                                    ? 'bg-slate-800 text-slate-300'
                                    : 'bg-slate-200/70 text-slate-600'
                                }`}
                              >
                                {alias}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-current/10 pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${t.pillIdle}`}
                        >
                          Detail Spek
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAskAboutProduct(product)}
                          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${t.primaryBtn}`}
                        >
                          <Sparkles className="h-3 w-3" />
                          Tanya AI
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ================================================================= */}
            {/* SECTION 2 (DI BAWAH KATALOG): UPLOAD MOM & PENCARIAN PRODUK AI   */}
            {/* ================================================================= */}
            <section
              ref={matcherSectionRef}
              className={`overflow-hidden rounded-lg border ${t.card}`}
            >
              {/* Colored Accent Header Bar (Exact Leno Widget Card Header) */}
              <div className={`flex flex-wrap items-center justify-between gap-2 px-6 py-4 ${t.accentHeader}`}>
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-5 w-5" />
                  <div>
                    <h2 className="text-base font-bold">
                      Upload MoM / Dokumen Kebutuhan — Cari Produk PT Len yang Sesuai
                    </h2>
                    <p className="text-xs text-white/85">
                      Unggah file MoM (.pdf, .docx, .txt, .md) atau ketik kebutuhan rapat pelanggan untuk dicocokkan langsung dengan katalog via n8n RAG.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Anti-Halusinasi &amp; Sitasi Wajib
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Left: File Upload Dropzone */}
                  <div className="lg:col-span-5">
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider opacity-75">
                      1. Upload Dokumen MoM / ToR / RFQ (Opsional)
                    </label>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        handleFileSelected(e.dataTransfer.files?.[0]);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
                        isDragging
                          ? dark
                            ? 'border-blue-400 bg-blue-500/10'
                            : 'border-[#8E1B22] bg-[#8E1B22]/5'
                          : `${t.cardSubtle} hover:border-current/40`
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt,.md,.csv"
                        className="hidden"
                        onChange={(e) => {
                          handleFileSelected(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />

                      {isParsingFile ? (
                        <>
                          <Loader2 className="h-8 w-8 animate-spin opacity-75" />
                          <p className="mt-2 text-xs font-medium">
                            Mengekstrak teks dokumen...
                          </p>
                        </>
                      ) : (
                        <>
                          <FileUp className="h-8 w-8 opacity-70" />
                          <p className="mt-2 text-sm font-semibold">
                            Klik atau tarik file MoM ke sini
                          </p>
                          <p className={`mt-1 text-xs ${t.mutedText}`}>
                            Mendukung PDF, DOCX, TXT, dan MD
                          </p>
                        </>
                      )}
                    </div>

                    {/* Uploaded File Preview Pill */}
                    {uploadedDoc && (
                      <div
                        className={`mt-3 rounded-lg border p-3 text-xs ${
                          dark
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <Paperclip className="mt-0.5 h-4 w-4 shrink-0" />
                            <div>
                              <p className="font-semibold">{uploadedDoc.fileName}</p>
                              <p className="opacity-80">
                                {uploadedDoc.fileSizeKb} KB •{' '}
                                {uploadedDoc.charCount.toLocaleString('id-ID')} karakter siap dianalisis
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUploadedDoc(null)}
                            className="rounded p-1 hover:bg-black/10"
                            title="Hapus file"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 line-clamp-3 rounded bg-black/5 p-2 font-mono text-[11px] opacity-80">
                          {uploadedDoc.text}
                        </p>
                      </div>
                    )}

                    {uploadError && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{uploadError}</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Prompt / MoM Textarea + Presets + Submit */}
                  <div className="flex flex-col lg:col-span-7">
                    <label
                      htmlFor="mom-prompt-input"
                      className="mb-2 block text-xs font-semibold uppercase tracking-wider opacity-75"
                    >
                      2. Ketik Kebutuhan Pelanggan / Paste MoM / Instruksi Analisis
                    </label>
                    <textarea
                      id="mom-prompt-input"
                      rows={5}
                      value={prompt}
                      disabled={isLoading}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Contoh: TNI AL butuh paket CMS kapal perang + sistem distribusi navigasi 100 Hz + datalink nasional bebas embargo. Rekomendasikan produk PT Len beserta spek dan gap-nya..."
                      className={`w-full rounded-lg border p-3.5 text-sm leading-relaxed outline-none transition disabled:opacity-50 ${t.inputBg}`}
                    />

                    {/* Quick Preset Chips */}
                    <div className="mt-3">
                      <span className={`text-[11px] font-medium ${t.mutedText}`}>
                        Atau coba skenario demo cepat:
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {PRESET_PROMPTS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={isLoading}
                            onClick={() => {
                              setPrompt(preset.prompt);
                              handleAnalyze(preset.prompt);
                            }}
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-50 ${t.pillIdle}`}
                          >
                            {preset.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className={`text-xs ${t.mutedText}`}>
                        Tersambung langsung ke <code className="font-mono">n8n WF-2 RAG</code> (76 chunks)
                      </span>
                      <button
                        type="button"
                        disabled={isLoading || (!prompt.trim() && !uploadedDoc)}
                        onClick={() => handleAnalyze()}
                        className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${t.primaryBtn}`}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Menganalisis Katalog...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Cari Produk Sesuai
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Error Alert */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-500"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Gagal Memproses Analisis RAG</p>
                      <p className="mt-0.5">{errorMsg}</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* ================================================================= */}
            {/* SECTION 3: HASIL ANALISIS & RIWAYAT REKOMENDASI PRISM AI          */}
            {/* ================================================================= */}
            <div ref={resultsRef} className="space-y-4">
              {(turns.length > 0 || isLoading) && (
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    <Clock className="h-4 w-4 opacity-70" />
                    Hasil Rekomendasi &amp; Riwayat Analisis ({turns.length})
                  </h2>
                  {turns.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTurns([]);
                        localStorage.removeItem(STORAGE_KEY);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-rose-500 transition hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Bersihkan Riwayat
                    </button>
                  )}
                </div>
              )}

              {isLoading && (
                <div className={`rounded-lg border p-5 ${t.card}`}>
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                    <div>
                      <p className="text-sm font-semibold">
                        PRISM AI sedang mencocokkan MoM dengan katalog PT Len...
                      </p>
                      <p className={`text-xs ${t.mutedText}`}>
                        Mengambil chunk relevan dari pgvector &amp; memverifikasi sitasi dengan Gemini
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {turns.map((turn) => (
                <article
                  key={turn.id}
                  className={`rounded-lg border p-5 sm:p-6 ${t.card}`}
                >
                  {/* Turn Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-current/10 pb-3">
                    <div className="max-w-3xl">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className={`rounded px-2 py-0.5 font-semibold ${
                            dark
                              ? 'bg-[#1B4B82] text-blue-100'
                              : 'bg-[#F9D6D9] text-[#8E1B22]'
                          }`}
                        >
                          Prompt / MoM
                        </span>
                        <span className={t.mutedText}>{turn.createdAt}</span>
                        {turn.response.latency_ms && (
                          <span className={t.mutedText}>
                            • {(turn.response.latency_ms / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm font-medium">{turn.prompt}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyTurn(turn)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${t.pillIdle}`}
                    >
                      {copiedId === turn.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Salin Hasil
                        </>
                      )}
                    </button>
                  </div>

                  {/* Summary */}
                  <div className={`mt-4 rounded-lg border p-4 text-sm leading-relaxed ${t.cardSubtle}`}>
                    {turn.response.summary}
                  </div>

                  {/* Recommended Products */}
                  {turn.response.recommended_products.length > 0 && (
                    <div className="mt-5">
                      <h4 className={`mb-2.5 text-xs font-semibold uppercase tracking-wider ${t.mutedText}`}>
                        Produk Rekomendasi PT Len ({turn.response.recommended_products.length})
                      </h4>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {turn.response.recommended_products.map((prod, idx) => (
                          <div
                            key={`${turn.id}-p-${idx}`}
                            className={`rounded-lg border p-3.5 ${t.cardSubtle}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-bold">{prod.name}</span>
                              <span
                                className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-bold ${getFitBadgeClass(
                                  prod.fit_status,
                                  dark
                                )}`}
                              >
                                {prod.fit_status}
                              </span>
                            </div>
                            <p className={`mt-1.5 text-xs leading-relaxed ${t.mutedText}`}>
                              {prod.role}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical Gaps */}
                  {turn.response.technical_gaps.length > 0 && (
                    <div
                      className={`mt-5 rounded-lg border p-4 ${
                        dark
                          ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                          : 'border-amber-300 bg-amber-50 text-amber-900'
                      }`}
                    >
                      <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        Technical Gaps / Perlu Konfirmasi PO ({turn.response.technical_gaps.length})
                      </h4>
                      <ul className="space-y-1 text-xs leading-relaxed">
                        {turn.response.technical_gaps.map((gap, idx) => (
                          <li key={`${turn.id}-g-${idx}`} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Citations */}
                  {turn.response.citations.length > 0 && (
                    <div className="mt-5">
                      <h4 className={`mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${t.mutedText}`}>
                        <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                        Sitasi Dokumen Sumber ({turn.response.citations.length})
                      </h4>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {turn.response.citations.map((cit, idx) => (
                          <div
                            key={`${turn.id}-c-${idx}`}
                            className={`rounded-lg border p-3 text-xs ${t.cardSubtle}`}
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                                <FileText className="h-3.5 w-3.5" />
                                {cit.source_file}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                  dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                Hal. {cit.page}
                              </span>
                            </div>
                            <p className="mt-1 font-medium">{cit.product}</p>
                            <p className={`mt-1 border-l-2 border-current/20 pl-2 italic ${t.mutedText}`}>
                              &ldquo;{cit.quote}&rdquo;
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className={`max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border shadow-2xl ${t.card}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-start justify-between gap-4 px-6 py-4 ${t.accentHeader}`}>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  {selectedProduct.category}
                </span>
                <h3 className="text-lg font-bold text-white">{selectedProduct.name}</h3>
                <p className="text-xs text-white/85">{selectedProduct.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <p className="leading-relaxed">{selectedProduct.summary}</p>

              {selectedProduct.aliases.length > 0 && (
                <div>
                  <h4 className={`mb-1.5 text-xs font-semibold uppercase ${t.mutedText}`}>
                    Nama Alias / Referensi Katalog
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProduct.aliases.map((a) => (
                      <span
                        key={a}
                        className={`rounded-md border px-2 py-0.5 text-xs ${t.cardSubtle}`}
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className={`mb-1.5 text-xs font-semibold uppercase ${t.mutedText}`}>
                  Kapabilitas Utama
                </h4>
                <ul className="space-y-1.5 text-xs">
                  {selectedProduct.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className={`mb-1.5 text-xs font-semibold uppercase ${t.mutedText}`}>
                  Spesifikasi Teknis (Dari Brosur)
                </h4>
                <div className={`rounded-lg border p-3.5 text-xs ${t.cardSubtle}`}>
                  <ul className="space-y-1.5">
                    {selectedProduct.keySpecs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={`flex items-center gap-2 text-xs ${t.mutedText}`}>
                <FileText className="h-3.5 w-3.5" />
                <span>Sumber: {selectedProduct.sourceRef}</span>
              </div>

              <div className="flex justify-end gap-2 border-t border-current/10 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className={`rounded-lg border px-4 py-2 text-xs font-medium ${t.pillIdle}`}
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleAskAboutProduct(selectedProduct)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold ${t.primaryBtn}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tanyakan Produk Ini ke PRISM AI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INFO MODAL */}
      {showInfoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowInfoModal(false)}
        >
          <div
            className={`w-full max-w-md rounded-xl border p-6 shadow-2xl ${t.card}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Tentang PRISM AI Prototype</h3>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="rounded p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className={`mt-2 text-xs leading-relaxed ${t.mutedText}`}>
              Prototype demo awal ini terhubung langsung ke pipeline <strong>n8n RAG + PostgreSQL (pgvector) + Google Gemini</strong> dengan 76 chunk terindeks dari 7 brosur resmi PT Len Industri (DEFEND ID 2025).
            </p>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li>• Katalog: 17 produk Electronic System PT Len</li>
              <li>• Upload Dokumen: PDF, DOCX, TXT, MD langsung di browser</li>
              <li>• Tema UI: Leno Light (Merah Len) &amp; Leno Dark (Navy Len)</li>
            </ul>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold ${t.primaryBtn}`}
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
