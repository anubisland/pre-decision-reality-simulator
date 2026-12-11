import React, { useState } from 'react';
import {
  Download,
  Printer,
  Copy,
  Check,
  Shield,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../data/translations';

export default function ShareableRiskCard({ lang, simulation }) {
  const t = UI_TEXT[lang];
  const [copied, setCopied] = useState(false);

  const category = getCategoryById(simulation.categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === simulation.jurisdictionId) || JURISDICTIONS[0];
  const topWarning = simulation.blackHoles[0];
  const topQuestion = simulation.interrogation[0];

  const riskColor =
    simulation.riskScore < 38
      ? '#10b981'
      : simulation.riskScore < 62
      ? '#f59e0b'
      : simulation.riskScore < 80
      ? '#f97316'
      : '#ef4444';

  const handleCopySummary = async () => {
    const text = [
      `${t.appName} (Anubisland)`,
      `${category.title[lang]} — ${jurisdiction[lang]}`,
      `${t.riskMeterTitle}: ${simulation.riskScore}%`,
      `${t.topWarningLabel}: ${topWarning?.title[lang]}`,
      `${t.topQuestionLabel}: ${topQuestion?.question[lang]}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    const width = 1080;
    const height = 720;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Soft pastel gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#f0f6fc');
    grad.addColorStop(1, '#e6f4f1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Outer white card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(44, 44, width - 88, height - 88, 32);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();

    const isRtl = lang === 'ar';
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = isRtl ? 'right' : 'left';
    const xAnchor = isRtl ? width - 90 : 90;

    // Brand Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(t.appName, xAnchor, 118);

    ctx.fillStyle = '#475569';
    ctx.font = '600 20px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(`${category.title[lang]}  •  ${jurisdiction[lang]}  •  Anubisland`, xAnchor, 158);

    // Risk Score Pill
    const pillX = isRtl ? 90 : width - 270;
    ctx.fillStyle = riskColor;
    ctx.beginPath();
    ctx.roundRect(pillX, 82, 180, 92, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px Plus Jakarta Sans, sans-serif';
    ctx.fillText(`${simulation.riskScore}%`, pillX + 90, 142);

    // Reset alignment for wrapped text
    ctx.textAlign = isRtl ? 'right' : 'left';
    const drawWrapped = (text, startY, maxWidth, lineHeight, color, font) => {
      ctx.fillStyle = color;
      ctx.font = font;
      const words = text.split(' ');
      let line = '';
      let y = startY;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, xAnchor, y);
          line = word;
          y += lineHeight;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, xAnchor, y);
      return y + lineHeight;
    };

    // Warning Box
    ctx.fillStyle = '#fff5f2';
    ctx.beginPath();
    ctx.roundRect(80, 210, width - 160, 170, 22);
    ctx.fill();
    ctx.fillStyle = '#be123c';
    ctx.font = 'bold 20px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(t.topWarningLabel, xAnchor, 252);
    drawWrapped(
      topWarning?.detail?.[lang]?.trim()
        ? `${topWarning.title[lang]} — ${topWarning.detail[lang]}`
        : `${topWarning?.title?.[lang] || ''}`,
      292,
      width - 210,
      32,
      '#334155',
      '600 21px Cairo, Plus Jakarta Sans, sans-serif'
    );

    // Question Box
    ctx.fillStyle = '#f5f3ff';
    ctx.beginPath();
    ctx.roundRect(80, 405, width - 160, 165, 22);
    ctx.fill();
    ctx.fillStyle = '#6d28d9';
    ctx.font = 'bold 20px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(t.topQuestionLabel, xAnchor, 447);
    drawWrapped(
      `“${topQuestion?.question[lang]}”`,
      488,
      width - 210,
      32,
      '#1e293b',
      '600 22px Cairo, Plus Jakarta Sans, sans-serif'
    );

    // Privacy footer
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px Cairo, Plus Jakarta Sans, sans-serif';
    ctx.fillText(t.privacyBadge, xAnchor, 628);

    const link = document.createElement('a');
    link.download = `decision-risk-card-${simulation.categoryId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="animate-fade-up space-y-6">
      <div className="no-print">
        <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">{t.shareTitle}</h3>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">{t.shareSubtitle}</p>
      </div>

      {/* Visual Privacy-Safe Card */}
      <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">
        <div className="pastel-slate flex items-center justify-between gap-4 border-b border-slate-200/80 p-6">
          <div className="flex items-center gap-3">
            <img
              src="./icons/app-icon-192.png"
              alt={t.appName}
              className="h-14 w-14 rounded-2xl shadow-xs"
            />
            <div>
              <p className="text-base font-extrabold text-slate-900">{t.appName}</p>
              <p className="text-xs font-semibold text-slate-600">
                {category.title[lang]} • {jurisdiction.flag} {jurisdiction[lang]}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-sky-800">
                <Shield className="h-3 w-3" />
                {t.privacyBadge}
              </span>
            </div>
          </div>

          <div
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: riskColor }}
          >
            <span className="text-2xl font-black leading-none">{simulation.riskScore}%</span>
            <span className="mt-1 text-[10px] font-bold opacity-90">RISK</span>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="pastel-coral rounded-2xl border p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              {t.topWarningLabel}
            </div>
            <p className="text-sm font-bold text-slate-900">{topWarning?.title[lang]}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {topWarning?.detail[lang]}
            </p>
          </div>

          <div className="pastel-lavender rounded-2xl border p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-violet-800">
              <HelpCircle className="h-4 w-4 text-violet-600" />
              {t.topQuestionLabel}
            </div>
            <p className="text-sm font-bold leading-relaxed text-slate-900">
              “{topQuestion?.question[lang]}”
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 text-[11px] font-semibold text-slate-400">
            <span>Anubisland • Pre-Decision Reality Simulator</span>
            <span>{new Date(simulation.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Export Actions */}
      <div className="no-print flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-sky-800 sm:text-sm"
        >
          <Download className="h-4 w-4" />
          {t.downloadPng}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 sm:text-sm"
        >
          <Printer className="h-4 w-4 text-sky-600" />
          {t.printPdf}
        </button>

        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 sm:text-sm"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? t.copied : t.copySummary}
        </button>
      </div>
    </div>
  );
}
