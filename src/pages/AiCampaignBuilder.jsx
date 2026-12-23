import { Fragment, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, ChevronDown, Download, LoaderCircle, MessageCircle, RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import { Link } from "react-router";
import FilostoriesIcon from "../assets/hero/Filostories.svg";

const WHATSAPP_NUMBER = "6289519870168";
const consultationWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo Filosovis, saya ingin membahas hasil AI Campaign Builder.")}`;

const services = [
  "Social media management",
  "Manajemen iklan digital",
  "Live streaming dan TikTok Shop",
  "KOL dan influencer",
  "Produksi konten",
  "Website dan SEO",
  "Branding dan desain",
];

const strategyLoadingStages = [
  "Membaca profil bisnis dan kebutuhan campaign",
  "Memetakan audiens dan tujuan",
  "Menyusun strategi platform dan konten",
  "Mencocokkan kebutuhan dengan paket Filosovis Agency",
  "Menyiapkan roadmap 90 hari dan mitigasi risiko",
];

const socialChannels = ["Instagram", "TikTok", "Threads", "Facebook", "LinkedIn", "YouTube", "X/Twitter"];
const supportedScrapeChannels = ["TikTok", "YouTube", "LinkedIn", "X/Twitter"];

const initialForm = {
  brandName: "",
  industry: "",
  website: "",
  channels: Object.fromEntries(socialChannels.map((channel) => [channel, ""])),
  services: [],
  businessDescription: "",
  targetAudience: "",
  budget: "",
  goals: "",
};

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-semibold text-secondary">
        {label}
        {hint && <span className="text-xs font-normal text-secondary/55">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-secondary outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10";

function TextList({ items }) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-relaxed text-secondary/80">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function StrategySection({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-7">
      <h2 className="font-display text-xl text-secondary md:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function pdfText(value) {
  return String(value ?? "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ");
}

function compactText(value, maxLength = 180) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}...` : text;
}

function getStrategyFlowSteps(strategy) {
  const channels = strategy.channelPlan.slice(0, 2).map((item) => item.channel).join(", ");
  const pillars = strategy.contentPillars.slice(0, 2).map((item) => item.name).join(", ");
  const objectives = strategy.objectives.slice(0, 2).join("; ");
  const kpis = strategy.kpis.slice(0, 2).map((item) => item.name).join(", ");

  return [
    {
      title: "Kondisi brand",
      theory: "Fakta, asumsi, dan data yang belum ada",
      detail: compactText(strategy.executiveSummary),
    },
    {
      title: "Audiens yang dituju",
      theory: "STP/JTBD: siapa dan kebutuhannya",
      detail: compactText(`${strategy.audience} Positioning: ${strategy.positioning}`),
    },
    {
      title: "Tujuan dan kanal",
      theory: "SMART/RACE: target dan peran kanal",
      detail: compactText(`Tujuan: ${objectives} Kanal: ${channels}`),
    },
    {
      title: "Pesan dan konten",
      theory: "AIDA: menarik perhatian sampai tindakan",
      detail: compactText(`Pilar: ${pillars}. ${strategy.sampleContents[0]?.headline || ""}`),
    },
    {
      title: "Ukur dan perbaiki",
      theory: "KPI: ukuran hasil yang dipantau",
      detail: compactText(`Pantau: ${kpis}. Lanjutkan melalui roadmap 90 hari dan evaluasi berkala.`),
    },
  ];
}

const postKpiMetrics = [
  { key: "views", label: "Views" },
  { key: "likes", label: "Likes" },
  { key: "comments", label: "Komentar" },
  { key: "shares", label: "Shares" },
];

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function getPostKpiAssessment(posts, post) {
  const metrics = postKpiMetrics.flatMap(({ key, label }) => {
    const value = post.metrics?.[key];
    if (!Number.isFinite(value)) return [];
    const sampleValues = posts
      .map((samplePost) => samplePost.metrics?.[key])
      .filter(Number.isFinite);
    const sampleMedian = sampleValues.length >= 2 ? median(sampleValues) : null;
    return [{
      key,
      label,
      value,
      sampleMedian,
      relative: sampleMedian === null ? null : value > sampleMedian ? "above" : value < sampleMedian ? "below" : "equal",
    }];
  });
  const comparableMetrics = metrics.filter((item) => item.relative !== null);
  const aboveMedian = comparableMetrics.filter((item) => item.relative === "above");
  const belowMedian = comparableMetrics.filter((item) => item.relative === "below");
  const views = comparableMetrics.find((item) => item.key === "views");
  const interactions = comparableMetrics.filter((item) => item.key !== "views");
  const interactionBelowMedian = interactions.length > 0 && interactions.every((item) => item.relative === "below");

  const strength = aboveMedian.length > 0
    ? `Lebih tinggi dari nilai tengah posting lain di akun ini: ${aboveMedian.map((item) => item.label).join(", ")}.`
    : comparableMetrics.length > 0
      ? "Belum ada angka yang lebih tinggi dari nilai tengah. Ini bukan berarti konten gagal."
      : "Belum cukup posting dengan data sejenis untuk dibandingkan. Angka yang tersedia bisa menjadi titik awal.";

  let opportunity;
  if (views?.relative === "above" && interactionBelowMedian) {
    opportunity = "Views lebih tinggi, tetapi interaksi lebih rendah dari nilai tengah. Coba jelaskan manfaat dengan lebih spesifik dan ajak audiens merespons.";
  } else if (belowMedian.length > 0) {
    opportunity = `Yang bisa diuji: ${belowMedian.map((item) => item.label).join(", ")} lebih rendah dari nilai tengah. Coba variasi topik, kalimat pembuka, atau ajakan pada konten berikutnya.`;
  } else if (comparableMetrics.length > 0) {
    opportunity = "Coba ulangi pendekatan konten ini dengan satu perubahan kecil. Perbandingan ini belum membuktikan apa penyebab angkanya.";
  } else {
    opportunity = "Kumpulkan lebih banyak data pada metrik yang sama sebelum menilai pola atau menetapkan target.";
  }

  let nextTest;
  if (views?.relative === "below") {
    nextTest = "Coba dua topik atau kalimat pembuka pada konten berikutnya, lalu bandingkan views dan respons audiens.";
  } else if (views?.relative === "above" && interactionBelowMedian) {
    nextTest = "Pertahankan tema yang menarik perhatian, lalu ubah satu hal pada manfaat atau ajakan agar audiens lebih terdorong merespons.";
  } else if (aboveMedian.some((item) => item.key === "comments" || item.key === "shares")) {
    nextTest = "Coba lagi tema yang memancing komentar atau dibagikan, dengan pertanyaan yang relevan.";
  } else {
    nextTest = "Ubah satu hal saja—topik, pembuka, atau ajakan—agar hasil konten berikutnya mudah dibandingkan.";
  }

  return {
    metrics,
    strength,
    opportunity,
    nextTest,
    explanation: "Views menunjukkan berapa kali konten ditonton, bukan jumlah orang unik. Likes, komentar, dan shares menunjukkan respons yang terlihat. Data ini tidak menunjukkan klik, calon pelanggan, atau penjualan.",
  };
}

function PostKpiAssessment({ posts, post }) {
  const assessment = getPostKpiAssessment(posts, post);

  return (
    <div className="mt-4 rounded-xl border-l-4 border-primary bg-slate-50 p-4">
      <h4 className="text-sm font-semibold text-secondary">Performa posting ini</h4>
      {assessment.metrics.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {assessment.metrics.map((metric) => (
            <span
              key={metric.key}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                metric.relative === "above"
                  ? "bg-emerald-100 text-emerald-800"
                  : metric.relative === "below"
                    ? "bg-amber-100 text-amber-900"
                    : "bg-white text-secondary/70"
              }`}
            >
              {metric.label}: {metric.value.toLocaleString("id-ID")}
              {metric.sampleMedian !== null
                ? ` · ${metric.relative === "above" ? "lebih tinggi" : metric.relative === "below" ? "lebih rendah" : "setara"} dari nilai tengah ${metric.sampleMedian.toLocaleString("id-ID")}`
                : " · belum cukup data pembanding"}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-secondary/70">Metrik publik untuk konten ini tidak tersedia.</p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-secondary/75"><strong>Yang terlihat:</strong> {assessment.strength}</p>
      <p className="mt-2 text-sm leading-relaxed text-secondary/75"><strong>Yang bisa dicoba:</strong> {assessment.opportunity}</p>
      <p className="mt-2 text-sm leading-relaxed text-secondary/75"><strong>Langkah uji:</strong> {assessment.nextTest}</p>
      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-semibold text-primary">Bagaimana membaca angka ini?</summary>
        <p className="mt-2 text-xs leading-relaxed text-secondary/60">{assessment.explanation}</p>
      </details>
    </div>
  );
}

function PostMetricChart({ posts, metric }) {
  const values = posts
    .map((post) => post.metrics?.[metric.key])
    .filter(Number.isFinite);
  if (values.length === 0) {
    return (
      <article className="rounded-xl border border-slate-100 bg-slate-50 p-4">
        <h4 className="text-sm font-semibold text-secondary">{metric.label}</h4>
        <p className="mt-3 text-xs text-secondary/60">Metrik ini tidak tersedia pada sampel posting.</p>
      </article>
    );
  }

  const sampleMedian = values.length >= 2 ? median(values) : null;
  const chartWidth = 360;
  const chartHeight = 128;
  const plotLeft = 34;
  const plotRight = 350;
  const plotTop = 12;
  const plotBottom = 100;
  const plotHeight = plotBottom - plotTop;
  const plotWidth = plotRight - plotLeft;
  const maxValue = Math.max(...values, sampleMedian || 0, 1);
  const slotWidth = plotWidth / posts.length;
  const barWidth = Math.min(24, slotWidth * 0.58);
  const medianY = sampleMedian === null ? null : plotBottom - (sampleMedian / maxValue) * plotHeight;

  return (
    <article className="min-w-0 rounded-xl border border-slate-100 bg-white p-3 sm:p-4">
      <h4 className="text-sm font-semibold text-secondary">{metric.label} tiap posting</h4>
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label={`${metric.label} untuk ${posts.length} posting; setiap batang mengikuti urutan daftar konten`}
        className="mt-3 w-full overflow-visible"
      >
        <line x1={plotLeft} y1={plotTop} x2={plotRight} y2={plotTop} stroke="#e2e8f0" strokeWidth="1" />
        <line x1={plotLeft} y1={plotBottom} x2={plotRight} y2={plotBottom} stroke="#cbd5e1" strokeWidth="1" />
        <text x="0" y={plotTop + 4} fill="#64748b" fontSize="9">{maxValue.toLocaleString("id-ID")}</text>
        <text x="18" y={plotBottom + 3} fill="#64748b" fontSize="9">0</text>
        {medianY !== null && (
          <>
            <line x1={plotLeft} y1={medianY} x2={plotRight} y2={medianY} stroke="#0f766e" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x={plotRight - 2} y={Math.max(plotTop + 9, medianY - 4)} textAnchor="end" fill="#0f766e" fontSize="9">
              nilai tengah
            </text>
          </>
        )}
        {posts.map((post, index) => {
          const value = post.metrics?.[metric.key];
          const hasValue = Number.isFinite(value);
          const barHeight = hasValue ? (value / maxValue) * plotHeight : 0;
          const x = plotLeft + (index * slotWidth) + ((slotWidth - barWidth) / 2);
          const fill = !hasValue || sampleMedian === null || value === sampleMedian
            ? "#0284c7"
            : value > sampleMedian
              ? "#059669"
              : "#d97706";
          return (
            <g key={post.url || `${metric.key}-${index}`}>
              {hasValue && (
                <rect
                  x={x}
                  y={plotBottom - Math.max(barHeight, value > 0 ? 1 : 0)}
                  width={barWidth}
                  height={Math.max(barHeight, value > 0 ? 1 : 0)}
                  rx="2"
                  fill={fill}
                >
                  <title>{`Posting ${index + 1}: ${metric.label} ${value.toLocaleString("id-ID")}${sampleMedian !== null ? `; nilai tengah ${sampleMedian.toLocaleString("id-ID")}` : ""}`}</title>
                </rect>
              )}
              <text
                x={plotLeft + (index * slotWidth) + (slotWidth / 2)}
                y={plotBottom + 16}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9"
              >
                {index + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-secondary/60">
        <span className="inline-flex items-center gap-1"><span className="size-2 rounded-sm bg-emerald-600" />Lebih tinggi</span>
        <span className="inline-flex items-center gap-1"><span className="size-2 rounded-sm bg-amber-600" />Lebih rendah</span>
        <span className="inline-flex items-center gap-1"><span className="size-2 rounded-sm bg-sky-600" />Setara / data kurang</span>
      </div>
      {sampleMedian === null && (
        <p className="mt-2 text-[10px] leading-relaxed text-secondary/55">Belum cukup data untuk menentukan nilai tengah.</p>
      )}
    </article>
  );
}

async function downloadStrategyPDF(strategy, brandName, socialResearch, socialWarnings, socialUsage) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const left = 18;
  const right = pageWidth - 18;
  let y = 22;

  const ensureSpace = (height) => {
    if (y + height > pageHeight - 22) {
      pdf.addPage();
      y = 22;
    }
  };

  const addText = (value, { size = 10, color = [47, 62, 78], gap = 4, bold = false } = {}) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(pdfText(value), right - left);
    const lineHeight = size * 0.48;
    ensureSpace(lines.length * lineHeight + gap);
    pdf.text(lines, left, y);
    y += lines.length * lineHeight + gap;
  };

  const addHeading = (title) => {
    ensureSpace(14);
    y += 3;
    addText(title, { size: 14, color: [1, 116, 255], bold: true, gap: 5 });
  };

  const addStrategyFlow = (steps) => {
    addHeading("Diagram alur strategi campaign");
    steps.forEach((step, index) => {
      const title = `${index + 1}. ${step.title} | ${step.theory}`;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      const titleLines = pdf.splitTextToSize(pdfText(title), right - left - 12);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      const detailLines = pdf.splitTextToSize(pdfText(step.detail), right - left - 12);
      const lineHeight = 4.5;
      const boxHeight = 7 + (titleLines.length + detailLines.length) * lineHeight;
      ensureSpace(boxHeight + (index < steps.length - 1 ? 10 : 4));
      pdf.setFillColor(242, 248, 255);
      pdf.roundedRect(left, y, right - left, boxHeight, 3, 3, "F");
      pdf.setTextColor(30, 55, 75);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text(titleLines, left + 6, y + 5);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(80, 95, 110);
      pdf.text(detailLines, left + 6, y + 5 + titleLines.length * lineHeight);
      y += boxHeight + 3;
      if (index < steps.length - 1) {
        pdf.setDrawColor(1, 116, 255);
        pdf.setLineWidth(0.7);
        pdf.line(left + 8, y, left + 8, y + 5);
        y += 7;
      }
    });
  };

  const addBullets = (items) => {
    items.forEach((item) => addText(`- ${item}`, { gap: 2 }));
    y += 2;
  };

  pdf.setFillColor(1, 116, 255);
  pdf.roundedRect(left, y, right - left, 31, 4, 4, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.text("Filosovis | AI Campaign Strategy", left + 6, y + 11);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(pdfText(brandName), left + 6, y + 21);
  y += 40;

  addText(strategy.title, { size: 17, color: [20, 38, 55], bold: true, gap: 3 });
  addText(`Disusun pada ${new Date().toLocaleDateString("id-ID")}`, { size: 9, color: [100, 116, 139], gap: 6 });
  addHeading("Ringkasan strategi");
  addText(strategy.executiveSummary);
  addStrategyFlow(getStrategyFlowSteps(strategy));
  addHeading("Positioning dan audiens");
  addText(`Positioning: ${strategy.positioning}`);
  addText(`Audiens utama: ${strategy.audience}`);
  addHeading("Tujuan campaign");
  addBullets(strategy.objectives);
  addHeading("Pilar konten");
  strategy.contentPillars.forEach((item) => {
    addText(item.name, { bold: true, gap: 2 });
    addText(item.description, { gap: 2 });
    addText(`Contoh: ${item.example}`, { size: 9, color: [100, 116, 139], gap: 4 });
  });
  addHeading("Rencana channel");
  strategy.channelPlan.forEach((item) => {
    addText(`${item.channel} - ${item.role}`, { bold: true, gap: 2 });
    addText(`Format: ${item.formats} | Frekuensi: ${item.frequency}`, { gap: 4 });
  });
  addHeading("Kalender campaign");
  strategy.campaignCalendar.forEach((item) => {
    addText(`${item.week}: ${item.focus}`, { bold: true, gap: 2 });
    addBullets(item.tasks);
  });
  addHeading("Roadmap 90 hari");
  strategy.roadmap90Days.forEach((item) => {
    addText(`${item.phase} · ${item.period}`, { bold: true, gap: 2 });
    addText(item.focus, { gap: 2 });
    addBullets(item.tasks);
  });
  addHeading("Contoh konten");
  strategy.sampleContents.forEach((item) => {
    addText(`${item.platform}: ${item.headline}`, { bold: true, gap: 2 });
    addText(item.caption, { gap: 2 });
    addText(`CTA: ${item.cta}`, { size: 9, color: [100, 116, 139], gap: 4 });
  });
  addHeading("Arahan anggaran");
  strategy.budgetGuidance.forEach((item) => {
    addText(`${item.channel} - ${item.percentage}%`, { bold: true, gap: 2 });
    addText(item.rationale, { gap: 4 });
  });
  addHeading("Metrik keberhasilan");
  strategy.kpis.forEach((item) => {
    addText(`${item.name}: ${item.target} (${item.tracking})`, { gap: 3 });
  });
  addHeading("Risiko & mitigasi");
  strategy.riskMitigations.forEach((item) => {
    addText(`Potensi risiko: ${item.risk}`, { bold: true, gap: 2 });
    addText(`Mitigasi: ${item.mitigation}`, { gap: 4 });
  });
  addHeading("Langkah berikutnya");
  addBullets(strategy.nextSteps);
  addHeading("Pencocokan paket Filosovis Agency");
  if (strategy.packageRecommendations.length > 0) {
    strategy.packageRecommendations.forEach((item, index) => {
      addText(`${index === 0 ? "Rekomendasi utama" : "Alternatif"}: ${item.packageName}`, { bold: true, gap: 2 });
      addText(`Kebutuhan yang cocok: ${item.matchedNeed}`, { gap: 2 });
      addText(`Alasan: ${item.reason}`, { gap: 2 });
      addText(`Perlu dikonfirmasi: ${item.scopeNote}`, { size: 9, color: [100, 116, 139], gap: 4 });
    });
  } else {
    addText("Belum ada paket yang cukup cocok dengan kebutuhan dalam brief. Tidak ada paket yang direkomendasikan agar hasil tidak dipaksakan.");
  }
  addText("Kecocokan ini adalah arahan awal; cakupan, harga, dan ketersediaan paket perlu dikonfirmasi ke Filosovis Agency.", {
    size: 8,
    color: [100, 116, 139],
    gap: 4,
  });
  if (strategy.researchFindings.length > 0) {
    addHeading("Temuan dari data publik");
    strategy.researchFindings.forEach((item) => {
      addText(`${item.platform}: ${item.finding}`, { bold: true, gap: 2 });
      addText(`Bukti: ${item.evidence}`);
      addText(`Implikasi: ${item.implication}`);
      addText(`Sumber: ${item.sourceUrl}`, { size: 8, color: [1, 116, 255], gap: 4 });
    });
  }
  if (socialResearch.length > 0 || socialWarnings.length > 0) {
    addHeading("Data sosial yang diperiksa");
    if (socialUsage) {
      addText(`Kredit terpakai: ${socialUsage.creditsUsed}. Sisa kredit: ${socialUsage.creditsRemaining ?? "tidak tersedia"}.`, { size: 9, gap: 4 });
    }
    socialResearch.forEach((account) => {
      addText(`${account.platform} · @${account.handle}`, { bold: true, gap: 2 });
      addText(`Profil: ${account.profile?.displayName || account.profile?.username || "data profil tidak tersedia"} · Followers: ${account.profile?.followers ?? "tidak tersedia"} · Posting diambil: ${account.posts.length}`);
      addText(`Sumber profil: ${account.sourceUrl}`, { size: 8, color: [1, 116, 255], gap: 3 });
      account.posts.forEach((post) => {
        addText(`${post.publishedAt || "Tanggal tidak tersedia"} · ${post.text || "Tanpa teks/caption"}`, { size: 9, gap: 2 });
        addText(`Likes: ${post.metrics.likes ?? "n/a"} · Komentar: ${post.metrics.comments ?? "n/a"} · Shares: ${post.metrics.shares ?? "n/a"} · Views: ${post.metrics.views ?? "n/a"}`, { size: 8, color: [100, 116, 139], gap: 2 });
        const assessment = getPostKpiAssessment(account.posts, post);
        addText(`Yang terlihat: ${assessment.strength}`, { size: 9, gap: 2 });
        addText(`Yang bisa dicoba: ${assessment.opportunity}`, { size: 9, gap: 2 });
        addText(`Uji berikutnya: ${assessment.nextTest}`, { size: 9, gap: 2 });
        addText(`Cara membaca: ${assessment.explanation}`, { size: 8, color: [100, 116, 139], gap: 3 });
        if (post.url) addText(`Sumber posting: ${post.url}`, { size: 8, color: [1, 116, 255], gap: 3 });
      });
    });
    socialWarnings.forEach((warning) => addText(`Tidak berhasil mengambil ${warning.platform}: ${warning.message}`, { size: 9, color: [180, 60, 40] }));
  }
  addText("Draft rekomendasi AI berdasarkan informasi yang diberikan. Sesuaikan dengan kapasitas, data aktual, dan kebutuhan bisnis sebelum dijalankan.", {
    size: 8,
    color: [100, 116, 139],
    gap: 4,
  });

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(120, 132, 145);
    pdf.text("Filosovis | Draft strategi campaign", left, pageHeight - 10);
    pdf.text(`${page} / ${pageCount}`, right, pageHeight - 10, { align: "right" });
  }

  const safeBrand = pdfText(brandName).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "brand";
  pdf.save(`strategi-campaign-${safeBrand}.pdf`);
}

function AiCampaignBuilder() {
  const [form, setForm] = useState(initialForm);
  const [consent, setConsent] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteToken, setQuoteToken] = useState("");
  const [quoteAccepted, setQuoteAccepted] = useState(false);
  const [researchRetryToken, setResearchRetryToken] = useState("");
  const [strategy, setStrategy] = useState(null);
  const [socialResearch, setSocialResearch] = useState([]);
  const [socialWarnings, setSocialWarnings] = useState([]);
  const [socialUsage, setSocialUsage] = useState(null);
  const [geminiModel, setGeminiModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updateChannel = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, channels: { ...current.channels, [name]: value } }));
    setQuote(null);
    setQuoteToken("");
    setQuoteAccepted(false);
    setResearchRetryToken("");
    setSocialResearch([]);
    setSocialWarnings([]);
    setSocialUsage(null);
  };

  const toggleService = (service) => {
    setForm((current) => ({
      ...current,
      services: current.services.includes(service) ? current.services.filter((item) => item !== service) : [...current.services, service],
    }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");

    if (form.services.length === 0) {
      setError("Pilih minimal satu layanan atau kebutuhan.");
      return;
    }
    if (!form.website.trim() && !Object.values(form.channels).some((value) => value.trim())) {
      setError("Isi website atau minimal satu akun media sosial agar strategi lebih relevan.");
      return;
    }
    if (!consent) {
      setError("Setujui pemrosesan informasi bisnis oleh Gemini untuk melanjutkan.");
      return;
    }

    if (quote || researchRetryToken) {
      if (quote && !quoteAccepted) {
        setError("Konfirmasi estimasi kredit sebelum memulai pengambilan data.");
        return;
      }

      const retryingSavedResearch = Boolean(researchRetryToken);
      let savedResearchAvailable = retryingSavedResearch;
      setLoading(true);
      setStrategy(null);
      try {
        const response = await fetch("/api/campaign-strategy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(retryingSavedResearch
            ? { ...form, socialResearchRetryToken: researchRetryToken }
            : { ...form, socialQuoteToken: quoteToken, socialConfirmed: true }),
        });
        const payload = await response.json();
        if (!response.ok) {
          if (typeof payload.socialResearchRetryToken === "string") {
            setResearchRetryToken(payload.socialResearchRetryToken);
            setSocialUsage(payload.socialUsage || null);
            setSocialWarnings(payload.socialWarnings || []);
            setQuote(null);
            setQuoteToken("");
            setQuoteAccepted(false);
            savedResearchAvailable = true;
          } else if (retryingSavedResearch && (response.status === 400 || response.status === 410)) {
            setResearchRetryToken("");
            savedResearchAvailable = false;
          }
          throw new Error(payload.error || "Strategi belum berhasil dibuat.");
        }
        setStrategy(payload.strategy);
        setSocialResearch(payload.socialResearch || []);
        setSocialWarnings(payload.socialWarnings || []);
        setSocialUsage(payload.socialUsage || null);
        setGeminiModel(payload.geminiModel || "");
        setResearchRetryToken("");
        setQuote(null);
        setQuoteToken("");
        setQuoteAccepted(false);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Terjadi kesalahan saat menghubungi layanan AI.");
        if (!savedResearchAvailable) {
          setQuote(null);
          setQuoteToken("");
          setQuoteAccepted(false);
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      
const response = await fetch("/api/social-estimate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ channels: form.channels }),
});

const responseText = await response.text();

let payload;
try {
  payload = JSON.parse(responseText);
} catch {
  console.error("Invalid API response:", {
    status: response.status,
    contentType: response.headers.get("content-type"),
    response: responseText.slice(0, 500),
  });

  throw new Error(
    "Server mengembalikan respons yang bukan JSON. Periksa konfigurasi backend API."
  );
}

if (!response.ok) {
  throw new Error(
    payload.error || "Estimasi Insight Social belum berhasil diperoleh."
  );
}

setQuote(payload.quote);
setQuoteToken(payload.quoteToken || "");
setQuoteAccepted(false);

    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Terjadi kesalahan saat memeriksa estimasi data sosial.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!strategy) return;
    setError("");
    setDownloading(true);
    try {
      await downloadStrategyPDF(strategy, form.brandName, socialResearch, socialWarnings, socialUsage);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "PDF belum berhasil dibuat.");
    } finally {
      setDownloading(false);
    }
  };

  const isGeneratingStrategy = loading && Boolean(quote || researchRetryToken);

  return (
    <div className="min-h-screen bg-[linear-gradient(145deg,#d9efff_0%,#f6fbff_48%,#e6f4ff_100%)] px-4 py-14 text-secondary md:px-8 md:py-20">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke beranda
        </Link>

        {!strategy ? (
          <>
            <header className="mx-auto mt-8 max-w-2xl text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20">
                <img src={FilostoriesIcon} alt="" aria-hidden="true" className="size-7 object-contain" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">Filosovis</p>
              <h1 className="mt-2 font-display text-4xl leading-tight text-secondary md:text-5xl">AI Campaign Builder</h1>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-secondary/65 md:text-base">
                Ceritakan bisnis dan kebutuhan Anda. Dapatkan draft strategi campaign yang bisa ditinjau dan diunduh sebagai PDF.
              </p>
            </header>

            <form onSubmit={submitForm} className="mx-auto mt-9 max-w-3xl space-y-6 rounded-3xl border border-white/80 bg-white/90 p-5 shadow-[0_24px_70px_rgba(28,85,130,0.12)] md:p-9">
              <section className="space-y-5" aria-labelledby="brand-section-title">
                <div>
                  <h2 id="brand-section-title" className="font-display text-xl text-secondary">Profil brand</h2>
                  <p className="mt-1 text-sm text-secondary/60">Informasi bisnis membantu AI menyusun rekomendasi yang lebih kontekstual.</p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Nama brand / perusahaan *">
                    <input className={inputClass} name="brandName" value={form.brandName} onChange={updateField} maxLength={120} placeholder="Contoh: Filosovis" required />
                  </Field>
                  <Field label="Industri" hint="Opsional">
                    <input className={inputClass} name="industry" value={form.industry} onChange={updateField} maxLength={100} placeholder="Contoh: F&B, fashion, jasa" />
                  </Field>
                </div>
              </section>

              <section className="space-y-5 border-t border-slate-100 pt-6" aria-labelledby="channels-section-title">
                <div>
                  <h2 id="channels-section-title" className="font-display text-xl text-secondary">Website dan media sosial *</h2>
                  <p className="mt-1 text-sm text-secondary/60">Isi minimal satu. Untuk platform yang didukung, backend akan mengambil profil publik dan maksimal 10 posting terbaru.</p>
                </div>
                <Field label="Website">
                  <input className={inputClass} name="website" value={form.website} onChange={updateField} maxLength={300} placeholder="brandanda.com" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  {socialChannels.map((channel) => (
                    <Field key={channel} label={channel} hint={supportedScrapeChannels.includes(channel) ? "Riset otomatis" : "Konteks saja"}>
                      <input
                        className={inputClass}
                        name={channel}
                        value={form.channels[channel]}
                        onChange={updateChannel}
                        maxLength={160}
                        placeholder={
                          channel === "LinkedIn"
                            ? "https://linkedin.com/company/nama-brand"
                            : `@brandanda atau URL ${channel}`
                        }
                      />
                    </Field>
                  ))}
                </div>
                <p className="rounded-xl bg-blue-50 px-4 py-3 text-xs leading-relaxed text-secondary/70">
                  Data otomatis tersedia untuk TikTok, YouTube, LinkedIn Company Page, dan X/Twitter. Instagram, Facebook, dan Threads belum didukung oleh katalog API yang terhubung. Isiannya hanya menjadi konteks dari Anda, bukan hasil riset otomatis.
                </p>
              </section>

              <section className="space-y-5 border-t border-slate-100 pt-6" aria-labelledby="needs-section-title">
                <div>
                  <h2 id="needs-section-title" className="font-display text-xl text-secondary">Kebutuhan campaign *</h2>
                  <p className="mt-1 text-sm text-secondary/60">Pilih satu atau beberapa area yang ingin dibantu.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {services.map((service) => {
                    const checked = form.services.includes(service);
                    return (
                      <label key={service} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${checked ? "border-primary bg-primary/5 text-primary" : "border-slate-200 bg-white text-secondary/80 hover:border-primary/40"}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleService(service)} className="mt-0.5 size-4 accent-primary" />
                        <span>{service}</span>
                      </label>
                    );
                  })}
                </div>
                <Field label="Ceritakan bisnis / produk dan kebutuhan Anda *" hint="Maks. 1.800 karakter">
                  <textarea className={`${inputClass} min-h-36 resize-y`} name="businessDescription" value={form.businessDescription} onChange={updateField} maxLength={1800} placeholder="Jelaskan produk atau layanan, keunggulan, dan tantangan campaign yang ingin diselesaikan." required />
                </Field>
              </section>

              <section className="space-y-5 border-t border-slate-100 pt-6" aria-labelledby="details-section-title">
                <div>
                  <h2 id="details-section-title" className="font-display text-xl text-secondary">Detail tambahan</h2>
                  <p className="mt-1 text-sm text-secondary/60">Semua kolom pada bagian ini opsional.</p>
                </div>
                <Field label="Target audience" hint="Opsional">
                  <input className={inputClass} name="targetAudience" value={form.targetAudience} onChange={updateField} maxLength={300} placeholder="Contoh: profesional muda di Jakarta" />
                </Field>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Budget campaign" hint="Opsional">
                    <input className={inputClass} name="budget" value={form.budget} onChange={updateField} maxLength={100} placeholder="Contoh: Rp10 juta per bulan" />
                  </Field>
                  <Field label="Goals" hint="Opsional">
                    <input className={inputClass} name="goals" value={form.goals} onChange={updateField} maxLength={300} placeholder="Contoh: meningkatkan leads berkualitas" />
                  </Field>
                </div>
              </section>

              <section className="border-t border-slate-100 pt-6">
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-secondary/75">
                  <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-4 shrink-0 accent-primary" />
                  <span>
                    Saya setuju informasi bisnis dikirim ke Gemini. Jika mengisi platform yang didukung, backend akan mengambil data profil dan posting publik melalui Insight Social, lalu meneruskan ringkasannya ke Gemini. Teks komentar tidak diambil; metrik yang tidak tersedia akan ditandai kosong. Form ini tidak meminta atau menyimpan data kontak pribadi.
                  </span>
                </label>
                {researchRetryToken && (
                  <p role="status" className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-relaxed text-secondary/75">
                    Data sosial tersimpan selama 10 menit setelah pengambilan sebelumnya. Tombol coba lagi akan memakai data yang sama tanpa meminta Insight Social mengambil ulang atau memakai kredit sosial tambahan.
                    {socialUsage && ` Kredit yang sudah terpakai: ${socialUsage.creditsUsed}.`}
                  </p>
                )}
                {quote && (
                  <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 md:p-5">
                    <h2 className="font-semibold text-secondary">Estimasi pemakaian kredit Insight Social</h2>
                    {quote.items.length > 0 ? (
                      <>
                        <ul className="mt-3 space-y-2">
                          {quote.items.map((item, index) => (
                            <li key={`${item.platform}-${item.type}-${index}`} className="flex items-start justify-between gap-4 text-sm text-secondary/75">
                              <span>{item.platform} · {item.type} · {item.handle}</span>
                              <span className="shrink-0 font-semibold text-secondary">
                                {item.creditsMin === item.creditsMax ? item.creditsMax : `${item.creditsMin}–${item.creditsMax}`} kredit
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 border-t border-blue-100 pt-3 text-sm font-bold text-secondary">
                          Total estimasi: {quote.totalMin === quote.totalMax ? quote.totalMax : `${quote.totalMin}–${quote.totalMax}`} kredit
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-secondary/65">
                          Hanya satu halaman data posting per akun yang diminta. Maksimal 10 posting per akun diteruskan ke AI; jumlah data yang dibaca provider dan biaya aktual dapat berbeda dari jumlah yang dianalisis. Hanya jumlah likes, komentar, share/repost, dan views yang tersedia yang dipakai—bukan teks komentar.
                        </p>
                      </>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-secondary/70">
                        Tidak ada akun pada platform yang didukung untuk diambil. Data sosial tidak akan memakai kredit Insight Social; hasil akan berdasarkan informasi yang Anda berikan.
                      </p>
                    )}
                    <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-secondary/75">
                      <input type="checkbox" checked={quoteAccepted} onChange={(event) => setQuoteAccepted(event.target.checked)} className="mt-1 size-4 shrink-0 accent-primary" />
                      <span>
                        {quote.items.length > 0
                          ? "Saya menyetujui pengambilan data publik dengan estimasi kredit di atas. Saya memahami biaya aktual mengikuti tagihan provider."
                          : "Saya memahami tidak ada pengambilan data sosial otomatis untuk akun yang diisi."}
                      </span>
                    </label>
                  </div>
                )}
                {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                <button type="submit" disabled={loading} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none">
                  {loading ? <LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> : <Sparkles aria-hidden="true" className="size-5" />}
                  {loading
                    ? (researchRetryToken ? "Menyusun strategi dari data tersimpan..." : quote ? "Mengambil data & menyusun strategi..." : "Memeriksa estimasi kredit...")
                    : researchRetryToken
                      ? "Coba lagi tanpa mengambil data ulang"
                      : quote
                        ? "Mulai riset & buat strategi"
                        : "Lihat estimasi & lanjut"}
                </button>
                {loading && <p role="status" className="mt-3 text-center text-xs text-secondary/55">Proses dapat memerlukan beberapa saat. Jangan tutup halaman ini.</p>}
              </section>
            </form>

            <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-relaxed text-secondary/55">
              Hasil adalah draft rekomendasi AI, bukan jaminan performa. Tinjau kembali asumsi, anggaran, dan kelayakannya sebelum dijalankan.
            </p>
          </>
        ) : (
          <div className="mx-auto mt-8 max-w-4xl">
            <header className="rounded-3xl bg-primary p-6 text-white shadow-xl shadow-primary/20 md:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Draft strategi untuk {form.brandName}</p>
              <h1 className="mt-3 font-display text-3xl leading-tight md:text-4xl">{strategy.title}</h1>
              <p className="mt-4 max-w-3xl leading-relaxed text-white/85">{strategy.executiveSummary}</p>
              {geminiModel && <p className="mt-2 text-xs text-white/65">Model AI: {geminiModel}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={handleDownload} disabled={downloading} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:bg-blue-50 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  {downloading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Download aria-hidden="true" className="size-4" />}
                  {downloading ? "Menyiapkan PDF..." : "Unduh hasil sebagai PDF"}
                </button>
                <button type="button" onClick={() => setStrategy(null)} className="rounded-xl border border-white/50 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  Ubah input
                </button>
              </div>
            </header>

            {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <StrategySection title="Diagram alur strategi campaign">
              <p className="mt-2 text-sm leading-relaxed text-secondary/65">
                Ringkasan hubungan diagnosis, teori, keputusan campaign, dan pengukuran dalam strategi ini.
              </p>
              <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-stretch">
                {getStrategyFlowSteps(strategy).map((step, index, steps) => (
                  <Fragment key={step.title}>
                    <article className="min-w-0 flex-1 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <h3 className="mt-3 text-sm font-semibold text-secondary">{step.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-primary">{step.theory}</p>
                      <p className="mt-2 text-xs leading-relaxed text-secondary/70">{step.detail}</p>
                    </article>
                    {index < steps.length - 1 && (
                      <>
                        <ArrowDown aria-hidden="true" className="mx-auto size-4 shrink-0 text-primary md:hidden" />
                        <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 self-center text-primary md:block" />
                      </>
                    )}
                  </Fragment>
                ))}
              </div>
            </StrategySection>

            <div className="mt-6 space-y-5">
              <StrategySection title="Positioning dan audiens">
                <p className="mt-3 text-sm leading-relaxed text-secondary/75"><strong>Positioning:</strong> {strategy.positioning}</p>
                <p className="mt-3 text-sm leading-relaxed text-secondary/75"><strong>Audiens utama:</strong> {strategy.audience}</p>
              </StrategySection>

              <StrategySection title="Tujuan campaign">
                <TextList items={strategy.objectives} />
              </StrategySection>

              <StrategySection title="Pilar konten">
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {strategy.contentPillars.map((item) => (
                    <article key={item.name} className="rounded-xl bg-slate-50 p-4">
                      <h3 className="font-semibold text-secondary">{item.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-secondary/70">{item.description}</p>
                      <p className="mt-3 text-xs leading-relaxed text-primary"><strong>Contoh:</strong> {item.example}</p>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Rencana channel">
                <div className="mt-4 space-y-3">
                  {strategy.channelPlan.map((item) => (
                    <article key={item.channel} className="rounded-xl bg-slate-50 p-4">
                      <h3 className="font-semibold text-secondary">{item.channel}</h3>
                      <p className="mt-1 text-sm text-secondary/70">{item.role}</p>
                      <p className="mt-2 text-xs text-secondary/60">Format: {item.formats} · Frekuensi: {item.frequency}</p>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Kalender campaign">
                <div className="mt-4 space-y-4">
                  {strategy.campaignCalendar.map((item) => (
                    <article key={item.week} className="rounded-xl border-l-4 border-primary bg-slate-50 p-4">
                      <h3 className="font-semibold text-secondary">{item.week}: {item.focus}</h3>
                      <TextList items={item.tasks} />
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Roadmap 90 hari">
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  {strategy.roadmap90Days.map((item, index) => (
                    <article key={item.phase} className="rounded-xl bg-slate-50 p-4">
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary font-bold text-white">
                        {index + 1}
                      </span>
                      <h3 className="mt-3 font-semibold text-secondary">{item.phase}</h3>
                      <p className="text-xs font-semibold text-primary">{item.period}</p>
                      <p className="mt-2 text-sm leading-relaxed text-secondary/70">{item.focus}</p>
                      <TextList items={item.tasks} />
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Contoh konten">
                <div className="mt-4 space-y-3">
                  {strategy.sampleContents.map((item, index) => (
                    <article key={`${item.platform}-${index}`} className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">{item.platform}</p>
                      <h3 className="mt-2 font-semibold text-secondary">{item.headline}</h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-secondary/75">{item.caption}</p>
                      <p className="mt-3 text-xs text-secondary/60"><strong>CTA:</strong> {item.cta}</p>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Arahan anggaran">
                <div className="mt-4 space-y-3">
                  {strategy.budgetGuidance.map((item) => (
                    <article key={item.channel} className="flex flex-col gap-2 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-secondary">{item.channel}</h3>
                        <p className="mt-1 text-sm text-secondary/70">{item.rationale}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">{item.percentage}%</span>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Metrik keberhasilan">
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {strategy.kpis.map((item) => (
                    <article key={item.name} className="rounded-xl bg-slate-50 p-4">
                      <h3 className="font-semibold text-secondary">{item.name}</h3>
                      <p className="mt-1 text-sm text-secondary/70">Target: {item.target}</p>
                      <p className="mt-1 text-xs text-secondary/55">Pantau: {item.tracking}</p>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Risiko & mitigasi">
                <div className="mt-4 space-y-3">
                  {strategy.riskMitigations.map((item, index) => (
                    <article key={`${item.risk}-${index}`} className="rounded-xl bg-slate-50 p-4">
                      <h3 className="flex items-start gap-2 font-semibold text-secondary">
                        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        <span>Potensi risiko: {item.risk}</span>
                      </h3>
                      <p className="mt-2 pl-6 text-sm leading-relaxed text-secondary/70">
                        <strong>Mitigasi:</strong> {item.mitigation}
                      </p>
                    </article>
                  ))}
                </div>
              </StrategySection>

              <StrategySection title="Langkah berikutnya">
                <ol className="mt-3 space-y-3">
                  {strategy.nextSteps.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-relaxed text-secondary/80">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </StrategySection>

              <StrategySection title="Pencocokan paket Filosovis Agency">
                {strategy.packageRecommendations.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {strategy.packageRecommendations.map((item, index) => (
                      <article key={item.packageName} className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-primary">
                          {index === 0 ? "Rekomendasi utama" : "Alternatif"}
                        </p>
                        <h3 className="mt-1 font-semibold text-secondary">{item.packageName}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-secondary/70"><strong>Kebutuhan yang cocok:</strong> {item.matchedNeed}</p>
                        <p className="mt-2 text-sm leading-relaxed text-secondary/70"><strong>Alasan:</strong> {item.reason}</p>
                        <p className="mt-2 text-xs leading-relaxed text-secondary/55"><strong>Perlu dikonfirmasi:</strong> {item.scopeNote}</p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-secondary/70">
                    Belum ada paket yang cukup cocok dengan kebutuhan dalam brief. Tidak ada paket yang direkomendasikan agar hasil tidak dipaksakan.
                  </p>
                )}
                <p className="mt-4 text-xs leading-relaxed text-secondary/55">
                  Kecocokan ini adalah arahan awal; cakupan, harga, dan ketersediaan paket perlu dikonfirmasi ke Filosovis Agency.
                </p>
              </StrategySection>

              {(socialResearch.length > 0 || socialWarnings.length > 0) && (
                <StrategySection title="Posting publik yang diperiksa">
                  <p className="mt-3 rounded-xl bg-blue-50 px-4 py-3 text-xs leading-relaxed text-secondary/65">
                    Cara membaca: garis putus-putus adalah nilai tengah (median) posting di akun yang sama. Hijau berarti lebih tinggi, jingga lebih rendah, dan biru setara atau belum cukup data pembanding. Ini bukan target campaign atau standar industri; usia posting belum diperhitungkan. Data publik tidak menunjukkan klik atau penjualan.
                  </p>
                  {socialUsage && (
                    <p className="mt-3 text-sm text-secondary/70">
                      Kredit Insight Social terpakai: <strong>{socialUsage.creditsUsed}</strong>
                      {socialUsage.creditsRemaining !== null && <> · Sisa kredit: <strong>{socialUsage.creditsRemaining}</strong></>}
                    </p>
                  )}
                  {socialWarnings.length > 0 && (
                    <ul className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      {socialWarnings.map((warning, index) => (
                        <li key={`${warning.platform}-${index}`}>{warning.platform}: {warning.message}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 space-y-4">
                    {socialResearch.map((account) => (
                      <article key={`${account.platform}-${account.handle}`} className="rounded-xl bg-slate-50 p-4">
                        <h3 className="font-semibold text-secondary">{account.platform} · @{account.handle}</h3>
                        <p className="mt-1 text-xs text-secondary/60">
                          {account.profile?.displayName || account.profile?.username || "Profil publik"}
                          {account.profile?.followers !== null && account.profile?.followers !== undefined && ` · ${account.profile.followers.toLocaleString("id-ID")} followers`}
                          {` · ${account.posts.length} posting dianalisis`}
                        </p>
                        <a href={account.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-xs text-primary underline">
                          Sumber profil
                        </a>
                        {account.posts.length > 1 && (
                          <div className="mt-5">
                            <h4 className="font-semibold text-secondary">Perbandingan performa posting</h4>
                            <p className="mt-1 text-xs leading-relaxed text-secondary/55">
                              Nomor di bawah batang sama dengan nomor pada daftar. Setiap grafik memiliki skala sendiri, jadi bandingkan posting hanya pada metrik yang sama.
                            </p>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                              {postKpiMetrics.map((metric) => (
                                <PostMetricChart key={metric.key} posts={account.posts} metric={metric} />
                              ))}
                            </div>
                          </div>
                        )}
                        {account.posts.length > 0 ? (
                          <ul className="mt-4 space-y-2">
                            {account.posts.map((post, index) => (
                              <li key={post.url || `${account.handle}-${index}`}>
                                <details className="group rounded-xl border border-slate-200 bg-white">
                                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                                    <span className="flex min-w-0 items-center gap-3">
                                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                        {index + 1}
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block text-sm font-semibold text-secondary">Posting {index + 1}</span>
                                        <span className="block text-xs text-secondary/55">{post.publishedAt || "Tanggal tidak tersedia"}</span>
                                      </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-2 text-xs text-secondary/60">
                                      <span>Views {post.metrics.views?.toLocaleString("id-ID") ?? "n/a"}</span>
                                      <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
                                    </span>
                                  </summary>
                                  <div className="border-t border-slate-100 p-4">
                                    <p className="whitespace-pre-line text-sm leading-relaxed text-secondary/80">{post.text || "Caption publik tidak tersedia."}</p>
                                    <p className="mt-2 text-xs leading-relaxed text-secondary/55">
                                      Views {post.metrics.views?.toLocaleString("id-ID") ?? "n/a"} · Likes {post.metrics.likes?.toLocaleString("id-ID") ?? "n/a"} · Komentar {post.metrics.comments?.toLocaleString("id-ID") ?? "n/a"} · Shares {post.metrics.shares?.toLocaleString("id-ID") ?? "n/a"}
                                    </p>
                                    <PostKpiAssessment posts={account.posts} post={post} />
                                    {post.url && <a href={post.url} target="_blank" rel="noreferrer" className="mt-3 inline-block break-all text-xs font-medium text-primary underline">Buka postingan sumber</a>}
                                  </div>
                                </details>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-3 text-sm text-secondary/60">Posting publik tidak tersedia untuk akun ini.</p>
                        )}
                      </article>
                    ))}
                  </div>
                </StrategySection>
              )}
            </div>

            <p className="mt-5 text-center text-xs leading-relaxed text-secondary/55">
              Draft ini dibuat AI berdasarkan informasi yang Anda berikan. Validasi asumsi dan anggaran sebelum menjalankan campaign.
            </p>

            <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-sm md:p-8">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CalendarDays aria-hidden="true" className="size-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl text-secondary">Siap menjalankan strategi ini?</h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-secondary/65">
                Diskusikan rekomendasi, risiko, dan kecocokan paket ini dengan tim Filosovis sebelum mulai menjalankannya.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href={consultationWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <MessageCircle aria-hidden="true" className="size-4" />
                  Diskusikan via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setStrategy(null)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Analisis lagi
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/5 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <Download aria-hidden="true" className="size-4" />
                  {downloading ? "Menyiapkan PDF..." : "Download PDF"}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
      {isGeneratingStrategy && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-900/20 p-4 backdrop-blur-md">
          <section
            role="status"
            aria-live="polite"
            aria-label="Strategi campaign sedang disusun"
            className="w-full max-w-2xl rounded-3xl border border-white/80 bg-white/95 px-6 py-10 shadow-2xl shadow-secondary/10 md:px-10"
          >
            <div className="flex flex-col items-center text-center">
              <LoaderCircle aria-hidden="true" className="size-10 animate-spin text-primary motion-reduce:animate-none" />
              <h2 className="mt-5 font-display text-2xl text-secondary">Strategi campaign sedang disusun</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-secondary/65">
                AI sedang mengolah brief Anda. Tahapan di bawah menunjukkan cakupan analisis, bukan progres real-time, mohon tunggu.
              </p>
            </div>
            <ul className="mx-auto mt-7 max-w-lg space-y-3">
              {strategyLoadingStages.map((stage) => (
                <li key={stage} className="flex items-start gap-3 text-sm leading-relaxed text-secondary/75">
                  <span aria-hidden="true" className="mt-0.5 size-5 shrink-0 rounded-full border-2 border-primary/40" />
                  <span>{stage}</span>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-center text-xs leading-relaxed text-secondary/55">
              Waktu proses bergantung pada data sosial dan respons AI. Mohon jangan tutup atau refresh halaman ini.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

export default AiCampaignBuilder;
