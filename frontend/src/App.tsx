import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  Clock,
  Copy,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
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
  Presentation,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UploadCloud,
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
  ROLE_META,
  TrainingRecord,
  UserRole,
  queryPrismRag,
  submitTrainingDocument,
} from './lib/api';
import { ExtractedDocument, extractTextFromFile } from './lib/docParser';
import { exportTurnToPdf, exportTurnToPptx } from './lib/exportProposal';

const HISTORY_STORAGE_KEY = 'prism_ai_leno_history_v1';
const TRAINING_STORAGE_KEY = 'prism_ai_leno_training_v1';
const THEME_KEY = 'prism_ai_leno_theme_v1';
const ROLE_KEY = 'prism_ai_leno_role_v1';

const CATEGORIES: Array<'Semua' | ProductCategory> = [
  'Semua',
  'Command & Control',
  'UAV & Avionics',
  'Communications',
  'Naval & Navigation',
  'Intelligence & Civil',
];

type ActivePage = 'home' | 'catalog' | 'history' | 'training';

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

interface AppProps {
  onOpenPresentation?: () => void;
}

export default function App({ onOpenPresentation }: AppProps) {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? saved === 'dark' : false;
  });

  const [role, setRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(ROLE_KEY) as UserRole | null;
    return saved && saved in ROLE_META ? saved : 'product_manager';
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePage, setActivePage] = useState<ActivePage>('home');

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
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // History page search
  const [historySearch, setHistorySearch] = useState('');

  // Training Bahan (PM / Admin) states
  const [trainFile, setTrainFile] = useState<ExtractedDocument | null>(null);
  const [isParsingTrainFile, setIsParsingTrainFile] = useState(false);
  const [trainFileError, setTrainFileError] = useState<string | null>(null);
  const [isDraggingTrain, setIsDraggingTrain] = useState(false);
  const [trainProduct, setTrainProduct] = useState('');
  const [trainAliases, setTrainAliases] = useState('');
  const [trainCategory, setTrainCategory] = useState<ProductCategory>('Command & Control');
  const [trainNotes, setTrainNotes] = useState('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainFeedback, setTrainFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const [turns, setTurns] = useState<ChatTurn[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ChatTurn[]) : [];
    } catch {
      return [];
    }
  });

  const [trainingLogs, setTrainingLogs] = useState<TrainingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(TRAINING_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TrainingRecord[]) : [];
    } catch {
      return [];
    }
  });

  const matcherSectionRef = useRef<HTMLElement | null>(null);
  const latestResultRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trainFileInputRef = useRef<HTMLInputElement | null>(null);

  const canTrain = ROLE_META[role].canTrain;
  const totalChunks = 76 + trainingLogs.reduce((acc, r) => acc + r.chunks_indexed, 0);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem(ROLE_KEY, role);
    if (!ROLE_META[role].canTrain && activePage === 'training') {
      setActivePage('home');
    }
  }, [role, activePage]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(turns));
    } catch {
      // Ignore quota issues
    }
  }, [turns]);

  useEffect(() => {
    try {
      localStorage.setItem(TRAINING_STORAGE_KEY, JSON.stringify(trainingLogs));
    } catch {
      // Ignore quota issues
    }
  }, [trainingLogs]);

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

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return turns;
    return turns.filter(
      (item) =>
        item.prompt.toLowerCase().includes(q) ||
        item.response.summary.toLowerCase().includes(q) ||
        item.response.recommended_products.some((p) =>
          p.name.toLowerCase().includes(q)
        )
    );
  }, [turns, historySearch]);

  async function handleMomFileSelected(file: File | null | undefined) {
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

  async function handleTrainFileSelected(file: File | null | undefined) {
    if (!file) return;
    setTrainFileError(null);
    setTrainFeedback(null);
    setIsParsingTrainFile(true);
    try {
      const extracted = await extractTextFromFile(file);
      setTrainFile(extracted);
      if (!trainProduct.trim()) {
        const guess = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
        setTrainProduct(guess);
      }
    } catch (err) {
      setTrainFileError(
        err instanceof Error ? err.message : 'Gagal mengekstrak teks dokumen brosur.'
      );
    } finally {
      setIsParsingTrainFile(false);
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
      const now = new Date();
      const newTurn: ChatTurn = {
        id: `turn-${Date.now()}`,
        prompt: displayPrompt,
        createdAt: now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        createdDate: now.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        response,
      };
      setTurns((prev) => [newTurn, ...prev]);
      setTimeout(() => {
        latestResultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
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

  async function handleSubmitTraining(simulateOnly = false) {
    const combinedContent = [
      trainFile ? `[ISI DOKUMEN: ${trainFile.fileName}]\n${trainFile.text}` : '',
      trainNotes.trim()
        ? `[CATATAN SPESIFIKASI / TACIT KNOWLEDGE (${ROLE_META[role].shortLabel})]\n${trainNotes.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    if (!trainProduct.trim() || !combinedContent) {
      setTrainFeedback({
        type: 'error',
        message:
          'Isi Nama Produk dan unggah minimal 1 file dokumen atau tuliskan catatan spesifikasi terlebih dahulu.',
      });
      return;
    }

    setTrainFeedback(null);
    setIsTraining(true);

    const sourceName = trainFile ? trainFile.fileName : `TacitNote_${trainProduct.trim()}.txt`;

    if (simulateOnly) {
      const estChunks = Math.max(1, Math.ceil(combinedContent.length / 1000));
      const rec: TrainingRecord = {
        id: `train-${Date.now()}`,
        canonical_product: trainProduct.trim(),
        aliases: trainAliases.trim(),
        category: trainCategory,
        source_file: sourceName,
        char_count: combinedContent.length,
        chunks_indexed: estChunks,
        mode: 'local_preview',
        submitted_by_role: ROLE_META[role].shortLabel,
        created_at: new Date().toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setTrainingLogs((prev) => [rec, ...prev]);
      setTrainFile(null);
      setTrainProduct('');
      setTrainAliases('');
      setTrainNotes('');
      setTrainFeedback({
        type: 'warning',
        message: `Tersimpan di Preview Lokal (~${estChunks} chunk). Untuk training permanen ke pgvector, import & Publish file n8n-workflows/WF-3-Train-From-UI.json di n8n lalu kirim ulang.`,
      });
      setIsTraining(false);
      return;
    }

    try {
      const res = await submitTrainingDocument({
        canonical_product: trainProduct.trim(),
        aliases: trainAliases.trim(),
        category: trainCategory,
        source_file: sourceName,
        content: combinedContent,
        submitted_by_role: ROLE_META[role].shortLabel,
      });

      const rec: TrainingRecord = {
        id: res.doc_id || `train-${Date.now()}`,
        canonical_product: trainProduct.trim(),
        aliases: trainAliases.trim(),
        category: trainCategory,
        source_file: sourceName,
        char_count: combinedContent.length,
        chunks_indexed: res.chunks_indexed,
        mode: 'n8n_live',
        submitted_by_role: ROLE_META[role].shortLabel,
        created_at: new Date().toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setTrainingLogs((prev) => [rec, ...prev]);
      setTrainFile(null);
      setTrainProduct('');
      setTrainAliases('');
      setTrainNotes('');
      setTrainFeedback({
        type: 'success',
        message: `Berhasil di-training ke n8n PGVector! ${res.chunks_indexed} chunk baru untuk "${rec.canonical_product}" sudah langsung bisa ditanyakan di PRISM AI.`,
      });
    } catch (err) {
      setTrainFeedback({
        type: 'warning',
        message:
          err instanceof Error
            ? err.message
            : 'Webhook WF-3 belum aktif di n8n. Kamu bisa klik "Simpan Preview UI" untuk demo tampilan atau Publish WF-3 di n8n.',
      });
    } finally {
      setIsTraining(false);
    }
  }

  function handleAskAboutProduct(product: CatalogProduct) {
    setSelectedProduct(null);
    setActivePage('home');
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

  async function handleExportPptx(turn: ChatTurn) {
    const key = `${turn.id}-pptx`;
    setExportingKey(key);
    try {
      await exportTurnToPptx(turn);
    } finally {
      setExportingKey(null);
    }
  }

  function handleExportPdf(turn: ChatTurn) {
    const key = `${turn.id}-pdf`;
    setExportingKey(key);
    try {
      exportTurnToPdf(turn);
    } finally {
      setTimeout(() => setExportingKey(null), 300);
    }
  }

  function handleDeleteTurn(id: string) {
    setTurns((prev) => prev.filter((item) => item.id !== id));
  }

  function scrollToMatcher() {
    setActivePage('home');
    setTimeout(() => {
      matcherSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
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

  // Reusable Analysis Result Card (dipakai di Hasil Terbaru Front Page & Halaman Khusus Riwayat Analisis)
  function renderAnalysisCard(turn: ChatTurn, allowDelete = false) {
    return (
      <article
        key={turn.id}
        className={`rounded-lg border p-5 sm:p-6 ${t.card}`}
      >
        {/* Header + Export Proposal Buttons */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-current/10 pb-3.5">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className={`rounded px-2 py-0.5 font-semibold ${
                  dark
                    ? 'bg-[#1B4B82] text-blue-100'
                    : 'bg-[#F9D6D9] text-[#8E1B22]'
                }`}
              >
                Prompt / MoM
              </span>
              {turn.createdDate && (
                <span className={t.mutedText}>{turn.createdDate}</span>
              )}
              <span className={t.mutedText}>{turn.createdAt}</span>
              {turn.response.latency_ms && (
                <span className={t.mutedText}>
                  • {(turn.response.latency_ms / 1000).toFixed(1)}s
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm font-medium">{turn.prompt}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exportingKey === `${turn.id}-pdf`}
              onClick={() => handleExportPdf(turn)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                dark
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                  : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
              title="Simpan hasil analisis sebagai Proposal PDF"
            >
              <Download className="h-3.5 w-3.5" />
              Save PDF
            </button>

            <button
              type="button"
              disabled={exportingKey === `${turn.id}-pptx`}
              onClick={() => handleExportPptx(turn)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                dark
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                  : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
              title="Simpan hasil analisis sebagai Deck Proposal PowerPoint (.pptx)"
            >
              {exportingKey === `${turn.id}-pptx` ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="h-3.5 w-3.5" />
              )}
              Save PPTX
            </button>

            <button
              type="button"
              onClick={() => handleCopyTurn(turn)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${t.pillIdle}`}
            >
              {copiedId === turn.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin
                </>
              )}
            </button>

            {allowDelete && (
              <button
                type="button"
                onClick={() => handleDeleteTurn(turn.id)}
                className="inline-flex items-center rounded-md border border-transparent p-1.5 text-rose-500 transition hover:bg-rose-500/10"
                title="Hapus item riwayat ini"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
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
    );
  }

  return (
    <div className={`flex h-screen w-full overflow-hidden ${t.pageBg}`}>
      {/* LENO-STYLE LEFT SIDEBAR (BERSIH — TANPA DAFTAR KATEGORI PRODUK) */}
      <aside
        className={`${
          sidebarOpen ? 'w-60' : 'w-0 overflow-hidden border-r-0'
        } flex shrink-0 flex-col transition-all duration-200 ${t.sidebar}`}
      >
        {/* Top Brand Logo */}
        <div
          className={`flex h-14 items-center px-5 ${
            dark ? 'border-b border-[#152844]' : 'border-b border-slate-100'
          }`}
        >
          <span className="text-2xl font-extrabold tracking-tight text-[#D92D36]">
            PRISM
          </span>
        </div>

        {/* Clean Navigation Links (1 Menu = 1 Halaman Fokus) */}
        <nav className="flex-1 space-y-1 py-3">
          <button
            type="button"
            onClick={() => setActivePage('home')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activePage === 'home' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <Home className="h-4 w-4" />
              Cari Solusi AI
            </span>
            <Sparkles className="h-3.5 w-3.5 opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => setActivePage('catalog')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activePage === 'catalog' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <Layers className="h-4 w-4" />
              Katalog Produk
            </span>
            <span className="text-xs opacity-75">{CATALOG_PRODUCTS.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('history')}
            className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
              activePage === 'history' ? t.sidebarActive : t.sidebarHover
            }`}
          >
            <span className="flex items-center gap-3">
              <History className="h-4 w-4" />
              Riwayat Analisis
            </span>
            <span className="text-xs opacity-75">{turns.length}</span>
          </button>

          {/* Role-Gated Menu: Khusus Product Manager & Admin */}
          {canTrain && (
            <div className="pt-3">
              <p className="mb-1.5 px-5 text-[10px] font-semibold uppercase tracking-wider opacity-55">
                {role === 'admin' ? 'Admin & Knowledge' : 'Product Manager'}
              </p>
              <button
                type="button"
                onClick={() => setActivePage('training')}
                className={`flex w-full items-center justify-between px-5 py-2.5 text-sm transition ${
                  activePage === 'training' ? t.sidebarActive : t.sidebarHover
                }`}
              >
                <span className="flex items-center gap-3">
                  <UploadCloud className="h-4 w-4" />
                  Training Bahan (RAG)
                </span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                  {totalChunks}
                </span>
              </button>
            </div>
          )}
        </nav>

        {/* Bottom Corporate Logo (PT Len Industri) */}
        <div
          className={`flex items-center justify-center px-5 py-3.5 ${
            dark ? 'border-t border-[#152844]' : 'border-t border-slate-200'
          }`}
        >
          <div className={dark ? 'rounded-md bg-white/95 px-3 py-1.5 shadow-xs' : ''}>
            <img
              src="/logo-len.png"
              alt="PT Len Industri (Persero)"
              className="h-9 w-auto object-contain"
            />
          </div>
        </div>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* LENO TOPBAR WITH ROLE SWITCHER (NO LOGIN REQUIRED) */}
        <header className={`flex h-14 shrink-0 items-center justify-between px-4 sm:px-5 ${t.topbar}`}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="rounded-md p-1.5 transition hover:bg-white/15"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-sm font-medium text-white/90 lg:inline">
              PRISM AI — Product Recommendation &amp; Solution Matching
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenPresentation && (
              <button
                type="button"
                onClick={onOpenPresentation}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/25"
                title="Buka Web Presentasi Interaktif (/presentasi)"
              >
                <Presentation className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Presentasi</span>
              </button>
            )}

            {/* Role-Based Switcher (Tanpa Login) */}
            <div className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs">
              <Shield className="h-3.5 w-3.5 text-white/85" />
              <label htmlFor="role-switcher" className="hidden text-white/80 sm:inline">
                Role:
              </label>
              <select
                id="role-switcher"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="cursor-pointer bg-transparent font-semibold text-white outline-none"
              >
                <option value="marketing" className="text-slate-900">
                  Marketing
                </option>
                <option value="product_manager" className="text-slate-900">
                  Product Manager
                </option>
                <option value="admin" className="text-slate-900">
                  Admin
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="rounded-full p-2 transition hover:bg-white/15"
              title={dark ? 'Mode Terang (Merah Len)' : 'Mode Gelap (Navy Len)'}
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowInfoModal(true)}
              className="rounded-full p-2 transition hover:bg-white/15"
              title="Informasi Sistem"
              aria-label="Info"
            >
              <Info className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setActivePage('history')}
              className="relative rounded-full p-2 transition hover:bg-white/15"
              title="Buka Riwayat Analisis"
              aria-label="Riwayat Analisis"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-1 ring-white/40">
                {turns.length}
              </span>
            </button>

            <div className="ml-1 hidden items-center gap-2.5 border-l border-white/20 pl-3 md:flex">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-white">
                  {ROLE_META[role].shortLabel}
                </p>
                <p className="text-[11px] text-white/75">Mode Demo (Tanpa Login)</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/40">
                <User className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* MAIN PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* =============================================================== */}
            {/* PAGE 1: BERANDA (UPLOAD MOM & CARI SOLUSI AI — ABOVE THE FOLD)  */}
            {/* =============================================================== */}
            {activePage === 'home' && (
              <>
                {/* Greeting Row */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                      {getGreeting()}, {ROLE_META[role].label} — PT Len Industri.
                    </h1>
                    <p className={`mt-1 text-sm ${t.mutedText}`}>
                      {ROLE_META[role].subtitle} • Unggah MoM pelanggan atau ketik kebutuhan di bawah untuk mencocokkan produk PT Len secara otomatis.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePage('catalog')}
                      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${t.pillIdle}`}
                    >
                      <Layers className="h-4 w-4" />
                      Lihat Katalog ({CATALOG_PRODUCTS.length} Produk)
                    </button>
                    {canTrain && (
                      <button
                        type="button"
                        onClick={() => setActivePage('training')}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition ${t.primaryBtn}`}
                      >
                        <UploadCloud className="h-4 w-4" />
                        Training Bahan (RAG)
                      </button>
                    )}
                  </div>
                </div>

                {/* 3 Interactive KPI Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setActivePage('catalog')}
                    className={`rounded-lg border p-5 text-left transition hover:shadow-md ${t.card}`}
                  >
                    <p className={`text-xs font-medium ${t.mutedText}`}>
                      Total Katalog Produk PT Len
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <Layers className="h-6 w-6 opacity-75" />
                      <span className="text-3xl font-bold">{CATALOG_PRODUCTS.length}</span>
                      <span className={`ml-auto inline-flex items-center gap-1 text-xs font-semibold ${dark ? 'text-blue-400' : 'text-[#8E1B22]'}`}>
                        Buka Katalog
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => canTrain && setActivePage('training')}
                    className={`rounded-lg border p-5 text-left transition ${canTrain ? 'hover:shadow-md cursor-pointer' : 'cursor-default'} ${t.card}`}
                  >
                    <p className={`text-xs font-medium ${t.mutedText}`}>
                      Indeks Vektor RAG (pgvector)
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <Database className="h-6 w-6 opacity-75" />
                      <span className="text-3xl font-bold">{totalChunks}</span>
                      <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        n8n Live
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePage('history')}
                    className={`rounded-lg border p-5 text-left transition hover:shadow-md ${t.card}`}
                  >
                    <p className={`text-xs font-medium ${t.mutedText}`}>
                      Riwayat Analisis &amp; Proposal
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <Cpu className="h-6 w-6 opacity-75" />
                      <span className="text-3xl font-bold">{turns.length}</span>
                      <span className={`ml-auto inline-flex items-center gap-1 text-xs font-semibold ${dark ? 'text-blue-400' : 'text-[#8E1B22]'}`}>
                        Lihat Semua
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                </div>

                {/* PANEL UTAMA ABOVE-THE-FOLD: UPLOAD MOM & PENCARIAN PRODUK AI */}
                <section
                  ref={matcherSectionRef}
                  className={`overflow-hidden rounded-lg border ${t.card}`}
                >
                  <div className={`flex flex-wrap items-center justify-between gap-2 px-6 py-4 ${t.accentHeader}`}>
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="h-5 w-5" />
                      <div>
                        <h2 className="text-base font-bold">
                          Upload MoM / Dokumen Kebutuhan — Cari Produk PT Len yang Sesuai
                        </h2>
                        <p className="text-xs text-white/85">
                          Unggah file MoM (.pdf, .docx, .txt, .md) atau ketik kebutuhan pelanggan untuk rekomendasi produk, lalu simpan hasilnya sebagai Proposal PDF / PPTX.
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
                      {/* Dropzone MoM */}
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
                            handleMomFileSelected(e.dataTransfer.files?.[0]);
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
                              handleMomFileSelected(e.target.files?.[0]);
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
                          </div>
                        )}

                        {uploadError && (
                          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{uploadError}</span>
                          </div>
                        )}
                      </div>

                      {/* Prompt Input */}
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
                            Tersambung langsung ke <code className="font-mono">n8n WF-2 RAG</code> ({totalChunks} chunks)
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

                {/* HASIL ANALISIS TERBARU */}
                <div ref={latestResultRef} className="space-y-4">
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

                  {turns.length > 0 && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 text-base font-bold">
                          <Sparkles className="h-4 w-4 opacity-75" />
                          Hasil Analisis Terbaru
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActivePage('history')}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline ${
                            dark ? 'text-blue-400' : 'text-[#8E1B22]'
                          }`}
                        >
                          Buka Semua Riwayat Analisis ({turns.length})
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {renderAnalysisCard(turns[0], false)}
                    </>
                  )}
                </div>

                {/* CUPLIKAN RINGKAS KATALOG (4 PRODUK) + TOMBOL KE HALAMAN KATALOG */}
                <section className={`rounded-lg border p-5 ${t.card}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold sm:text-base">
                        Cuplikan Katalog Produk PT Len Industri
                      </h2>
                      <p className={`text-xs ${t.mutedText}`}>
                        Semua produk di bawah sudah terindeks di RAG. Buka halaman Katalog Produk untuk melihat ke-17 produk lengkap.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePage('catalog')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${t.pillIdle}`}
                    >
                      Lihat Semua 17 Produk
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {CATALOG_PRODUCTS.slice(0, 4).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className={`rounded-lg border p-3.5 text-left transition hover:shadow-sm ${t.cardSubtle}`}
                      >
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                            dark
                              ? 'bg-[#1B4B82]/50 text-blue-200'
                              : 'bg-[#8E1B22]/10 text-[#8E1B22]'
                          }`}
                        >
                          {product.category}
                        </span>
                        <p className="mt-2 text-xs font-bold">{product.name}</p>
                        <p className={`mt-0.5 line-clamp-2 text-[11px] ${t.mutedText}`}>
                          {product.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* =============================================================== */}
            {/* PAGE 2: HALAMAN KHUSUS KATALOG PRODUK PT LEN (17 PRODUK)        */}
            {/* =============================================================== */}
            {activePage === 'catalog' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold sm:text-2xl">
                      Katalog Produk PT Len Industri (17 Produk)
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToMatcher}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition ${t.primaryBtn}`}
                  >
                    <Sparkles className="h-4 w-4" />
                    Upload MoM &amp; Cari Solusi AI
                  </button>
                </div>

                <section className={`rounded-lg border p-5 sm:p-6 ${t.card}`}>
                  <div className="flex flex-col gap-4 border-b border-current/10 pb-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-wrap gap-2">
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
              </div>
            )}

            {/* =============================================================== */}
            {/* PAGE 2: HALAMAN KHUSUS RIWAYAT ANALISIS + EXPORT PDF / PPTX     */}
            {/* =============================================================== */}
            {activePage === 'history' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold sm:text-2xl">
                      Riwayat Analisis &amp; Export Proposal
                    </h1>
                    <p className={`mt-1 text-sm ${t.mutedText}`}>
                      Kelola seluruh hasil analisis MoM / prompt dan unduh langsung sebagai dokumen <strong>Proposal PDF</strong> atau dek presentasi <strong>PowerPoint (.pptx)</strong>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={scrollToMatcher}
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition ${t.primaryBtn}`}
                    >
                      <FileUp className="h-4 w-4" />
                      Analisis MoM Baru
                    </button>
                    {turns.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTurns([]);
                          localStorage.removeItem(HISTORY_STORAGE_KEY);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3.5 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Semua
                      </button>
                    )}
                  </div>
                </div>

                {/* Search Bar Riwayat */}
                <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 ${t.card}`}>
                  <div className="relative w-full sm:w-96">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Cari riwayat berdasarkan prompt, produk, atau ringkasan..."
                      className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none transition ${t.inputBg}`}
                    />
                  </div>
                  <span className={`text-xs ${t.mutedText}`}>
                    Menampilkan <strong>{filteredHistory.length}</strong> dari{' '}
                    <strong>{turns.length}</strong> riwayat analisis
                  </span>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className={`rounded-lg border border-dashed p-12 text-center ${t.card}`}>
                    <Clock className="mx-auto h-10 w-10 opacity-40" />
                    <h3 className="mt-3 text-base font-semibold">
                      {turns.length === 0
                        ? 'Belum Ada Riwayat Analisis'
                        : 'Tidak Ada Riwayat yang Cocok'}
                    </h3>
                    <p className={`mx-auto mt-1 max-w-md text-xs ${t.mutedText}`}>
                      {turns.length === 0
                        ? 'Mulai analisis MoM atau coba salah satu skenario demo di halaman utama agar hasilnya tersimpan di sini dan bisa di-export ke PDF / PPTX.'
                        : 'Coba ubah kata kunci pencarian kamu.'}
                    </p>
                    {turns.length === 0 && (
                      <button
                        type="button"
                        onClick={scrollToMatcher}
                        className={`mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${t.primaryBtn}`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Mulai Analisis Sekarang
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredHistory.map((turn) => renderAnalysisCard(turn, true))}
                  </div>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* PAGE 3: TRAINING BAHAN RAG (KHUSUS PRODUCT MANAGER & ADMIN)     */}
            {/* =============================================================== */}
            {activePage === 'training' && canTrain && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-bold sm:text-2xl">
                        Training Bahan Knowledge Base (RAG)
                      </h1>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          role === 'admin'
                            ? 'bg-purple-500/15 text-purple-500'
                            : 'bg-blue-500/15 text-blue-500'
                        }`}
                      >
                        {ROLE_META[role].shortLabel}
                      </span>
                    </div>
                    <p className={`mt-1 text-sm ${t.mutedText}`}>
                      Unggah brosur/datasheet baru atau tambahkan <em>Tacit Knowledge</em> (spesifikasi yang belum ada di brosur) agar langsung diproses oleh <strong>n8n (`WF-3`)</strong> dan masuk ke indeks vektor <strong>pgvector</strong>.
                    </p>
                  </div>
                </div>

                {/* Admin-only Quick Status Banner */}
                {role === 'admin' && (
                  <div className={`grid gap-4 sm:grid-cols-3`}>
                    <div className={`rounded-lg border p-4 ${t.card}`}>
                      <p className={`text-xs ${t.mutedText}`}>Total Chunks Aktif</p>
                      <p className="mt-1 text-2xl font-bold">{totalChunks}</p>
                      <p className="mt-0.5 text-[11px] text-emerald-500">
                        76 base (`data_clean`) + {totalChunks - 76} tambahan UI
                      </p>
                    </div>
                    <div className={`rounded-lg border p-4 ${t.card}`}>
                      <p className={`text-xs ${t.mutedText}`}>Endpoint Training n8n</p>
                      <p className="mt-1 font-mono text-xs font-semibold">/api/train → WF-3</p>
                      <p className={`mt-1 text-[11px] ${t.mutedText}`}>
                        Model: models/gemini-embedding-001
                      </p>
                    </div>
                    <div className={`rounded-lg border p-4 ${t.card}`}>
                      <p className={`text-xs ${t.mutedText}`}>Dokumen Masuk via UI</p>
                      <p className="mt-1 text-2xl font-bold">{trainingLogs.length}</p>
                      <p className={`mt-0.5 text-[11px] ${t.mutedText}`}>
                        Tersimpan di sesi browser &amp; pgvector
                      </p>
                    </div>
                  </div>
                )}

                {/* Main Training Upload Form */}
                <section className={`overflow-hidden rounded-lg border ${t.card}`}>
                  <div className={`flex flex-wrap items-center justify-between gap-2 px-6 py-4 ${t.accentHeader}`}>
                    <div className="flex items-center gap-2.5">
                      <UploadCloud className="h-5 w-5" />
                      <div>
                        <h2 className="text-base font-bold">
                          Upload Brosur / Datasheet Baru &amp; Re-Index ke n8n RAG
                        </h2>
                        <p className="text-xs text-white/85">
                          Teks dokumen diekstrak di browser, dipotong otomatis (1200 chars), lalu di-embed ke tabel <code>n8n_prism_vectors</code>.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 p-6 lg:grid-cols-12">
                    {/* Left: Upload File */}
                    <div className="space-y-4 lg:col-span-5">
                      <div>
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider opacity-75">
                          1. Upload File Brosur / Datasheet / Spec Sheet
                        </label>
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingTrain(true);
                          }}
                          onDragLeave={() => setIsDraggingTrain(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingTrain(false);
                            handleTrainFileSelected(e.dataTransfer.files?.[0]);
                          }}
                          onClick={() => trainFileInputRef.current?.click()}
                          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
                            isDraggingTrain
                              ? dark
                                ? 'border-blue-400 bg-blue-500/10'
                                : 'border-[#8E1B22] bg-[#8E1B22]/5'
                              : `${t.cardSubtle} hover:border-current/40`
                          }`}
                        >
                          <input
                            ref={trainFileInputRef}
                            type="file"
                            accept=".pdf,.docx,.txt,.md"
                            className="hidden"
                            onChange={(e) => {
                              handleTrainFileSelected(e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                          {isParsingTrainFile ? (
                            <>
                              <Loader2 className="h-8 w-8 animate-spin opacity-75" />
                              <p className="mt-2 text-xs font-medium">
                                Membaca &amp; mengekstrak teks dokumen...
                              </p>
                            </>
                          ) : (
                            <>
                              <UploadCloud className="h-8 w-8 opacity-70" />
                              <p className="mt-2 text-sm font-semibold">
                                Klik atau tarik dokumen produk ke sini
                              </p>
                              <p className={`mt-1 text-xs ${t.mutedText}`}>
                                Format: PDF, DOCX, TXT, atau MD
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {trainFile && (
                        <div
                          className={`rounded-lg border p-3 text-xs ${
                            dark
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold">{trainFile.fileName}</p>
                              <p className="opacity-80">
                                {trainFile.fileSizeKb} KB •{' '}
                                {trainFile.charCount.toLocaleString('id-ID')} karakter siap di-embed
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTrainFile(null)}
                              className="rounded p-1 hover:bg-black/10"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-2 line-clamp-4 rounded bg-black/5 p-2 font-mono text-[11px] opacity-80">
                            {trainFile.text}
                          </p>
                        </div>
                      )}

                      {trainFileError && (
                        <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{trainFileError}</span>
                        </div>
                      )}

                      <div className={`rounded-lg border p-3.5 text-xs ${t.cardSubtle}`}>
                        <p className="font-semibold">Cara Mengaktifkan Training Live di n8n:</p>
                        <ol className={`mt-1.5 list-decimal space-y-1 pl-4 ${t.mutedText}`}>
                          <li>Buka <strong>http://localhost:5678</strong></li>
                          <li>Import file <code>n8n-workflows/WF-3-Train-From-UI.json</code></li>
                          <li>Klik <strong>Publish</strong> — tombol di kanan akan langsung men-training ke <code>pgvector</code>!</li>
                        </ol>
                      </div>
                    </div>

                    {/* Right: Product Metadata & Tacit Notes */}
                    <div className="space-y-4 lg:col-span-7">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold">
                            Nama Produk Kanonikal *
                          </label>
                          <input
                            type="text"
                            value={trainProduct}
                            onChange={(e) => setTrainProduct(e.target.value)}
                            placeholder="Contoh: AXYS-ISR atau RADAR-LEN-X1"
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${t.inputBg}`}
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold">
                            Kategori Produk
                          </label>
                          <select
                            value={trainCategory}
                            onChange={(e) =>
                              setTrainCategory(e.target.value as ProductCategory)
                            }
                            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${t.inputBg}`}
                          >
                            {CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold">
                          Nama Alias / Sinonim (Pisahkan dengan koma)
                        </label>
                        <input
                          type="text"
                          value={trainAliases}
                          onChange={(e) => setTrainAliases(e.target.value)}
                          placeholder="Contoh: AXYS - ISR, ISR Command Control, C4ISR Len"
                          className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${t.inputBg}`}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold">
                          Spesifikasi Tambahan / PO Tacit Knowledge (Opsional jika sudah upload file)
                        </label>
                        <textarea
                          rows={5}
                          value={trainNotes}
                          onChange={(e) => setTrainNotes(e.target.value)}
                          placeholder="Masukkan angka teknis yang tidak ada di brosur (mis. Konsumsi daya AXYS-ISR: 650 Watt, bobot rak 45 kg, dukungan MIL-STD-810G, kompatibilitas integrasi kapal korvet...)"
                          className={`w-full rounded-lg border p-3 text-sm leading-relaxed outline-none ${t.inputBg}`}
                        />
                      </div>

                      {trainFeedback && (
                        <div
                          className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                            trainFeedback.type === 'success'
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                              : trainFeedback.type === 'warning'
                              ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                              : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                          }`}
                        >
                          {trainFeedback.type === 'success' ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0" />
                          ) : (
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          )}
                          <span>{trainFeedback.message}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                        <button
                          type="button"
                          disabled={isTraining}
                          onClick={() => handleSubmitTraining(true)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${t.pillIdle}`}
                        >
                          Simpan Preview UI
                        </button>
                        <button
                          type="button"
                          disabled={isTraining}
                          onClick={() => handleSubmitTraining(false)}
                          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition disabled:opacity-40 ${t.primaryBtn}`}
                        >
                          {isTraining ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Mengirim ke n8n &amp; Re-Indexing...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-4 w-4" />
                              Proses &amp; Training ke n8n (pgvector)
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Riwayat Training dari UI */}
                <section className={`rounded-lg border p-5 sm:p-6 ${t.card}`}>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold">
                      Riwayat Dokumen yang Di-Training dari UI ({trainingLogs.length})
                    </h3>
                    {trainingLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTrainingLogs([]);
                          localStorage.removeItem(TRAINING_STORAGE_KEY);
                        }}
                        className="text-xs text-rose-500 hover:underline"
                      >
                        Bersihkan Log UI
                      </button>
                    )}
                  </div>

                  {trainingLogs.length === 0 ? (
                    <p className={`rounded-lg border border-dashed p-6 text-center text-xs ${t.cardSubtle} ${t.mutedText}`}>
                      Belum ada dokumen tambahan yang di-training dari UI. Saat ini RAG menggunakan 76 chunk dasar dari folder <code>data_clean/</code>.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {trainingLogs.map((log) => (
                        <div
                          key={log.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-xs ${t.cardSubtle}`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm">{log.canonical_product}</span>
                              <span
                                className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                  log.mode === 'n8n_live'
                                    ? 'bg-emerald-500/15 text-emerald-500'
                                    : 'bg-amber-500/15 text-amber-500'
                                }`}
                              >
                                {log.mode === 'n8n_live'
                                  ? 'TERINDEKS PGVECTOR'
                                  : 'PREVIEW LOKAL'}
                              </span>
                            </div>
                            <p className={`mt-1 ${t.mutedText}`}>
                              File: {log.source_file} • {log.char_count.toLocaleString('id-ID')} karakter • +{log.chunks_indexed} chunk • oleh {log.submitted_by_role}
                            </p>
                          </div>
                          <span className={t.mutedText}>{log.created_at}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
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
              Prototype PRISM AI terhubung ke <strong>n8n RAG + PostgreSQL (pgvector) + Google Gemini</strong> dengan 17 produk katalog PT Len Industri (DEFEND ID 2025).
            </p>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li>• <strong>Role Switcher (Tanpa Login):</strong> Marketing, Product Manager, Admin</li>
              <li>• <strong>Training Bahan (PM &amp; Admin):</strong> Upload brosur/tacit notes → <code>WF-3</code> n8n</li>
              <li>• <strong>Riwayat Analisis:</strong> Halaman terpisah + Export Proposal <strong>PDF &amp; PPTX</strong></li>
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
