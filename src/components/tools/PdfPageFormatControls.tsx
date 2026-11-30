import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PdfImagePageSize } from '../../pdf/pdfModifier';
import { useLocaleStore } from '../../stores/useLocaleStore';
import { TRANSLATIONS } from '../../i18n/translations';

export interface PdfOutputFormatState {
  pageSize: PdfImagePageSize;
  marginSize: 'none' | 'small' | 'normal';
  qualityPreset: 'low' | 'medium' | 'high';
  customUnit: 'mm' | 'in';
  customWidth: number;
  customHeight: number;
}

export function toPdfPoints(val: number, unit: 'mm' | 'in'): number {
  const safe = Math.max(10, Number(val) || 100);
  return unit === 'in' ? safe * 72 : (safe * 72) / 25.4;
}

export const ScannerTrustBadge: React.FC = () => {
  const locale = useLocaleStore((s) => s.locale);
  const t = TRANSLATIONS[locale];
  return (
    <div className="mb-6 flex items-center justify-center">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium shadow-sm">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{t.scanner.trustBadge}</span>
      </div>
    </div>
  );
};

interface PdfPageFormatControlsProps {
  value: PdfOutputFormatState;
  onChange: (next: PdfOutputFormatState) => void;
}

const PAGE_FORMATS: { id: PdfImagePageSize; label: string }[] = [
  { id: 'A4', label: 'A4' },
  { id: 'Letter', label: 'US Letter' },
  { id: 'Legal', label: 'Legal' },
  { id: 'IDCard', label: 'ID Card' },
  { id: 'Fit', label: 'Fit Image' },
  { id: 'Custom', label: 'Custom' },
];

export const PdfPageFormatControls: React.FC<PdfPageFormatControlsProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="p-3.5 rounded-xl bg-[#0C0C12] border border-white/5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Page Format */}
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="text-xs font-semibold text-zinc-300 mr-1">Page Format:</label>
          {PAGE_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              onClick={() => onChange({ ...value, pageSize: fmt.id })}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                value.pageSize === fmt.id
                  ? 'border-brand-gold bg-amber-500/15 text-white shadow-gold-glow'
                  : 'border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>

        {/* Margin */}
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-semibold text-zinc-300 mr-1">Margin:</label>
          {(['none', 'small', 'normal'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ ...value, marginSize: m })}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border capitalize transition ${
                value.marginSize === m
                  ? 'border-brand-gold bg-amber-500/15 text-white shadow-gold-glow'
                  : 'border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Dimensions (when Custom is active) */}
      {value.pageSize === 'Custom' && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/5 text-xs">
          <span className="text-zinc-400 font-medium">Custom Size:</span>
          <div className="flex items-center gap-1.5">
            <label className="text-zinc-400">W:</label>
            <input
              type="number"
              min={10}
              max={2000}
              step="0.5"
              value={value.customWidth}
              onChange={(e) =>
                onChange({ ...value, customWidth: Math.max(10, Number(e.target.value) || 210) })
              }
              className="w-20 px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-white text-center"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label className="text-zinc-400">H:</label>
            <input
              type="number"
              min={10}
              max={2000}
              step="0.5"
              value={value.customHeight}
              onChange={(e) =>
                onChange({ ...value, customHeight: Math.max(10, Number(e.target.value) || 297) })
              }
              className="w-20 px-2 py-1 rounded-lg bg-zinc-900 border border-white/10 text-white text-center"
            />
          </div>
          <div className="flex items-center bg-zinc-900 rounded-lg border border-white/10 p-0.5">
            {(['mm', 'in'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onChange({ ...value, customUnit: unit })}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                  value.customUnit === unit
                    ? 'bg-brand-gold text-black'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* DPI / File Size Quality Control */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
        <label className="text-xs font-semibold text-zinc-300 mr-1">DPI / Quality (KB Size):</label>
        {[
          { id: 'low' as const, label: 'Low (~96 DPI · Smallest KB)' },
          { id: 'medium' as const, label: 'Medium (~150 DPI · Balanced)' },
          { id: 'high' as const, label: 'High (~300 DPI · Print)' },
        ].map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => onChange({ ...value, qualityPreset: q.id })}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
              value.qualityPreset === q.id
                ? 'border-brand-gold bg-amber-500/15 text-brand-gold'
                : 'border-white/10 text-zinc-400 hover:text-white'
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
};
