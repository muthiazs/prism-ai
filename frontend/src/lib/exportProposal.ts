import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import { ChatTurn } from './api';

const LEN_RED = '8E1B22';
const LEN_NAVY = '153B6B';
const SLATE_DARK = '1E293B';
const SLATE_MUTED = '475569';
const BG_LIGHT = 'F8FAFC';

function buildSafeFilename(prefix: string, ext: string): string {
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  return `${prefix}_${stamp}.${ext}`;
}

function getStatusHex(status: string): { bg: string; fg: string } {
  const s = String(status || '').toUpperCase();
  if (s === 'MATCH') return { bg: 'DCFCE7', fg: '166534' };
  if (s === 'PARTIAL') return { bg: 'FEF3C7', fg: '92400E' };
  return { bg: 'FFE4E6', fg: '9F1239' };
}

export async function exportTurnToPptx(turn: ChatTurn): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'PRISM AI — PT Len Industri (Persero)';
  pptx.company = 'PT Len Industri (Persero) / DEFEND ID';
  pptx.subject = 'Draft Proposal Solusi Produk PT Len Industri';
  pptx.title = 'PRISM AI — Draft Proposal Solusi';

  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const addSlideChrome = (slide: PptxGenJS.Slide, title: string, slideNum: number) => {
    slide.background = { color: BG_LIGHT };
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.72,
      fill: { color: LEN_RED },
    });
    slide.addText(title, {
      x: 0.45,
      y: 0.14,
      w: 7.5,
      h: 0.45,
      fontSize: 17,
      bold: true,
      color: 'FFFFFF',
      fontFace: 'Calibri',
    });
    slide.addText('DRAFT — PRISM AI', {
      x: 8.1,
      y: 0.2,
      w: 1.55,
      h: 0.32,
      fontSize: 9,
      bold: true,
      align: 'center',
      color: 'FFFFFF',
      fill: { color: '6E1319' },
      fontFace: 'Calibri',
    });
    slide.addText(
      `PT Len Industri (Persero) • DEFEND ID  |  Dihasilkan oleh PRISM AI (${dateLabel})`,
      {
        x: 0.45,
        y: 5.25,
        w: 8.2,
        h: 0.25,
        fontSize: 8.5,
        color: SLATE_MUTED,
        fontFace: 'Calibri',
      }
    );
    slide.addText(`${slideNum}`, {
      x: 9.1,
      y: 5.25,
      w: 0.45,
      h: 0.25,
      fontSize: 9,
      bold: true,
      align: 'right',
      color: SLATE_MUTED,
      fontFace: 'Calibri',
    });
  };

  // SLIDE 1 — COVER
  const s1 = pptx.addSlide();
  s1.background = { color: LEN_NAVY };
  s1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 0.35,
    h: 5.625,
    fill: { color: LEN_RED },
  });
  s1.addText('PT LEN INDUSTRI (PERSERO)  •  DEFEND ID', {
    x: 0.85,
    y: 0.85,
    w: 8.5,
    h: 0.35,
    fontSize: 11,
    bold: true,
    color: '93C5FD',
    charSpacing: 1.5,
    fontFace: 'Calibri',
  });
  s1.addText('DRAFT PROPOSAL REKOMENDASI SOLUSI', {
    x: 0.85,
    y: 1.45,
    w: 8.4,
    h: 1.1,
    fontSize: 32,
    bold: true,
    color: 'FFFFFF',
    fontFace: 'Calibri',
  });
  s1.addText(
    'Disusun otomatis oleh PRISM AI (Product Recommendation & Intelligence for Solution Matching) berdasarkan katalog resmi PT Len Industri.',
    {
      x: 0.85,
      y: 2.65,
      w: 7.8,
      h: 0.8,
      fontSize: 13.5,
      color: 'E2E8F0',
      fontFace: 'Calibri',
    }
  );
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 0.85,
    y: 3.75,
    w: 3.1,
    h: 0.42,
    fill: { color: LEN_RED },
    rectRadius: 0.08,
  });
  s1.addText('STATUS: DRAFT — PERLU REVIEW PO', {
    x: 0.85,
    y: 3.77,
    w: 3.1,
    h: 0.38,
    fontSize: 10,
    bold: true,
    align: 'center',
    color: 'FFFFFF',
    fontFace: 'Calibri',
  });
  s1.addText(`Tanggal: ${dateLabel}  •  Waktu Analisis: ${turn.createdAt}`, {
    x: 0.85,
    y: 4.85,
    w: 8,
    h: 0.3,
    fontSize: 10,
    color: 'CBD5E1',
    fontFace: 'Calibri',
  });

  // SLIDE 2 — KEBUTUHAN PELANGGAN & RINGKASAN EKSEKUTIF
  const s2 = pptx.addSlide();
  addSlideChrome(s2, '1. Kebutuhan Pelanggan & Ringkasan Solusi', 2);

  s2.addText('Ringkasan Prompt / MoM Pelanggan:', {
    x: 0.45,
    y: 0.95,
    w: 9.1,
    h: 0.3,
    fontSize: 11,
    bold: true,
    color: LEN_RED,
    fontFace: 'Calibri',
  });
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.45,
    y: 1.28,
    w: 9.1,
    h: 1.45,
    fill: { color: 'FFFFFF' },
    line: { color: 'CBD5E1', pt: 1 },
    rectRadius: 0.06,
  });
  const shortPrompt =
    turn.prompt.length > 480 ? `${turn.prompt.slice(0, 480)}...` : turn.prompt;
  s2.addText(shortPrompt, {
    x: 0.62,
    y: 1.38,
    w: 8.75,
    h: 1.25,
    fontSize: 10.5,
    color: SLATE_DARK,
    valign: 'top',
    fontFace: 'Calibri',
  });

  s2.addText('Ringkasan Rekomendasi PRISM AI:', {
    x: 0.45,
    y: 2.95,
    w: 9.1,
    h: 0.3,
    fontSize: 11,
    bold: true,
    color: LEN_NAVY,
    fontFace: 'Calibri',
  });
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.45,
    y: 3.28,
    w: 9.1,
    h: 1.75,
    fill: { color: 'EFF6FF' },
    line: { color: 'BFDBFE', pt: 1 },
    rectRadius: 0.06,
  });
  s2.addText(turn.response.summary || '-', {
    x: 0.62,
    y: 3.4,
    w: 8.75,
    h: 1.52,
    fontSize: 11.5,
    color: SLATE_DARK,
    valign: 'top',
    fontFace: 'Calibri',
  });

  // SLIDE 3 — REKOMENDASI PAKET PRODUK PT LEN
  const s3 = pptx.addSlide();
  addSlideChrome(s3, '2. Rekomendasi Paket Produk PT Len Industri', 3);

  const products = turn.response.recommended_products.slice(0, 6);
  if (products.length === 0) {
    s3.addText('Belum ada produk katalog yang cocok untuk kebutuhan ini.', {
      x: 0.5,
      y: 1.5,
      w: 9,
      h: 0.5,
      fontSize: 13,
      color: SLATE_MUTED,
    });
  } else {
    products.forEach((prod, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 0.45 + col * 4.65;
      const y = 0.98 + row * 1.36;
      const badge = getStatusHex(prod.fit_status);

      s3.addShape(pptx.ShapeType.roundRect, {
        x,
        y,
        w: 4.45,
        h: 1.22,
        fill: { color: 'FFFFFF' },
        line: { color: 'CBD5E1', pt: 1 },
        rectRadius: 0.06,
      });
      s3.addText(prod.name, {
        x: x + 0.15,
        y: y + 0.1,
        w: 3.1,
        h: 0.32,
        fontSize: 11.5,
        bold: true,
        color: SLATE_DARK,
        fontFace: 'Calibri',
      });
      s3.addText(prod.fit_status, {
        x: x + 3.35,
        y: y + 0.12,
        w: 0.95,
        h: 0.25,
        fontSize: 8.5,
        bold: true,
        align: 'center',
        color: badge.fg,
        fill: { color: badge.bg },
        fontFace: 'Calibri',
      });
      s3.addText(prod.role, {
        x: x + 0.15,
        y: y + 0.44,
        w: 4.15,
        h: 0.7,
        fontSize: 9.5,
        color: SLATE_MUTED,
        valign: 'top',
        fontFace: 'Calibri',
      });
    });
  }

  // SLIDE 4 — TECHNICAL GAPS & KONFIRMASI PO
  const s4 = pptx.addSlide();
  addSlideChrome(s4, '3. Technical Gaps & Tindak Lanjut Engineering (PO)', 4);

  const gaps = turn.response.technical_gaps;
  if (gaps.length === 0) {
    s4.addShape(pptx.ShapeType.roundRect, {
      x: 0.45,
      y: 1.15,
      w: 9.1,
      h: 1.0,
      fill: { color: 'ECFDF5' },
      line: { color: 'A7F3D0', pt: 1 },
      rectRadius: 0.06,
    });
    s4.addText(
      'Tidak ditemukan celah spesifikasi mayor berdasarkan dokumen katalog. Tetap lakukan validasi akhir bersama Product Owner sebelum penawaran resmi.',
      {
        x: 0.65,
        y: 1.32,
        w: 8.7,
        h: 0.65,
        fontSize: 11.5,
        color: '065F46',
        fontFace: 'Calibri',
      }
    );
  } else {
    s4.addShape(pptx.ShapeType.roundRect, {
      x: 0.45,
      y: 1.0,
      w: 9.1,
      h: 3.9,
      fill: { color: 'FFFBEB' },
      line: { color: 'FCD34D', pt: 1.2 },
      rectRadius: 0.06,
    });
    const gapTextItems = gaps.slice(0, 8).map((g) => ({
      text: `${g}\n`,
      options: { bullet: true, fontSize: 11, color: '78350F', breakLine: true },
    }));
    s4.addText(gapTextItems, {
      x: 0.68,
      y: 1.2,
      w: 8.65,
      h: 3.55,
      valign: 'top',
      fontFace: 'Calibri',
    });
  }

  // SLIDE 5 — SITASI DOKUMEN SUMBER
  const s5 = pptx.addSlide();
  addSlideChrome(s5, '4. Lampiran Sitasi Dokumen Katalog Sumber', 5);

  const citations = turn.response.citations.slice(0, 5);
  if (citations.length === 0) {
    s5.addText('Tidak ada sitasi brosur yang terlampir.', {
      x: 0.5,
      y: 1.3,
      w: 9,
      h: 0.4,
      fontSize: 12,
      color: SLATE_MUTED,
    });
  } else {
    citations.forEach((cit, idx) => {
      const y = 0.95 + idx * 0.82;
      s5.addShape(pptx.ShapeType.roundRect, {
        x: 0.45,
        y,
        w: 9.1,
        h: 0.72,
        fill: { color: 'FFFFFF' },
        line: { color: 'CBD5E1', pt: 0.75 },
        rectRadius: 0.05,
      });
      s5.addText(`${cit.source_file}  (Hal. ${cit.page})  —  ${cit.product}`, {
        x: 0.6,
        y: y + 0.06,
        w: 8.8,
        h: 0.24,
        fontSize: 9.5,
        bold: true,
        color: LEN_NAVY,
        fontFace: 'Calibri',
      });
      const shortQuote =
        cit.quote.length > 155 ? `${cit.quote.slice(0, 155)}...` : cit.quote;
      s5.addText(`"${shortQuote}"`, {
        x: 0.6,
        y: y + 0.3,
        w: 8.8,
        h: 0.36,
        fontSize: 8.5,
        italic: true,
        color: SLATE_MUTED,
        fontFace: 'Calibri',
      });
    });
  }

  await pptx.writeFile({ fileName: buildSafeFilename('PRISM_Proposal', 'pptx') });
}

export function exportTurnToPdf(turn: ChatTurn): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const dateLabel = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner (Leno Crimson)
  doc.setFillColor(142, 27, 34);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('PRISM AI — DRAFT PROPOSAL SOLUSI', margin, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `PT Len Industri (Persero) / DEFEND ID  |  ${dateLabel}  (${turn.createdAt})`,
    margin,
    19
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('STATUS: DRAFT — PERLU REVIEW PO', pageWidth - margin, 19, {
    align: 'right',
  });

  y = 36;

  // Section 1: Prompt / MoM
  doc.setTextColor(142, 27, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Kebutuhan Pelanggan / MoM', margin, y);
  y += 5;

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const promptLines = doc.splitTextToSize(turn.prompt, maxWidth - 6);
  const promptBoxH = promptLines.length * 4.6 + 6;
  ensureSpace(promptBoxH + 4);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, maxWidth, promptBoxH, 2, 2, 'FD');
  doc.text(promptLines, margin + 3, y + 5);
  y += promptBoxH + 7;

  // Section 2: Executive Summary
  ensureSpace(24);
  doc.setTextColor(21, 59, 107);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. Ringkasan Rekomendasi PRISM AI', margin, y);
  y += 5;

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(turn.response.summary || '-', maxWidth - 6);
  const summaryBoxH = summaryLines.length * 4.8 + 6;
  ensureSpace(summaryBoxH + 4);
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, maxWidth, summaryBoxH, 2, 2, 'FD');
  doc.text(summaryLines, margin + 3, y + 5);
  y += summaryBoxH + 8;

  // Section 3: Recommended Products
  ensureSpace(16);
  doc.setTextColor(21, 59, 107);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(
    `3. Rekomendasi Produk PT Len (${turn.response.recommended_products.length})`,
    margin,
    y
  );
  y += 6;

  turn.response.recommended_products.forEach((prod) => {
    const roleLines = doc.splitTextToSize(prod.role, maxWidth - 8);
    const boxH = roleLines.length * 4.5 + 11;
    ensureSpace(boxH + 3);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, maxWidth, boxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(prod.name, margin + 4, y + 5.5);

    const status = String(prod.fit_status || '').toUpperCase();
    if (status === 'MATCH') doc.setTextColor(22, 101, 52);
    else if (status === 'PARTIAL') doc.setTextColor(146, 64, 14);
    else doc.setTextColor(159, 18, 57);
    doc.setFontSize(8.5);
    doc.text(`[${status}]`, pageWidth - margin - 4, y + 5.5, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(roleLines, margin + 4, y + 10.5);
    y += boxH + 3.5;
  });

  // Section 4: Technical Gaps
  if (turn.response.technical_gaps.length > 0) {
    y += 3;
    ensureSpace(18);
    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(
      `4. Technical Gaps / Perlu Konfirmasi PO (${turn.response.technical_gaps.length})`,
      margin,
      y
    );
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120, 53, 15);
    turn.response.technical_gaps.forEach((gap) => {
      const gapLines = doc.splitTextToSize(`• ${gap}`, maxWidth - 6);
      const h = gapLines.length * 4.5 + 3;
      ensureSpace(h + 2);
      doc.setFillColor(255, 251, 235);
      doc.setDrawColor(252, 211, 77);
      doc.roundedRect(margin, y, maxWidth, h, 1.5, 1.5, 'FD');
      doc.text(gapLines, margin + 3, y + 4.3);
      y += h + 2.5;
    });
  }

  // Section 5: Citations
  if (turn.response.citations.length > 0) {
    y += 4;
    ensureSpace(18);
    doc.setTextColor(21, 59, 107);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(
      `5. Sitasi Dokumen Sumber (${turn.response.citations.length})`,
      margin,
      y
    );
    y += 5;

    turn.response.citations.forEach((cit) => {
      const quoteLines = doc.splitTextToSize(`"${cit.quote}"`, maxWidth - 8);
      const h = quoteLines.length * 4.2 + 9.5;
      ensureSpace(h + 3);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, maxWidth, h, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(6, 95, 70);
      doc.text(
        `${cit.source_file} (Hal. ${cit.page}) — ${cit.product}`,
        margin + 3.5,
        y + 4.8
      );

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.3);
      doc.setTextColor(71, 85, 105);
      doc.text(quoteLines, margin + 3.5, y + 9.2);
      y += h + 2.5;
    });
  }

  // Footers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'PRISM AI • PT Len Industri (Persero) / DEFEND ID — Dokumen Draft Otomatis',
      margin,
      pageHeight - 8
    );
    doc.text(`Halaman ${i} / ${totalPages}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  doc.save(buildSafeFilename('PRISM_Proposal', 'pdf'));
}
