import React, { useState } from 'react';
import { Minimize2, Download, Zap, Shield, Sparkles } from 'lucide-react';
import { FileUploader } from '../components/tools/FileUploader';
import { ProcessingModal } from '../components/tools/ProcessingModal';
import { ResultModal } from '../components/tools/ResultModal';
import { compressPdf } from '../pdf/pdfModifier';
import { useToastStore } from '../stores/useToastStore';
import { formatBytes, sanitizeFilename } from '../utils/downloadHelpers';
import { useLocaleStore } from '../stores/useLocaleStore';
import { TRANSLATIONS } from '../i18n/translations';

export const CompressPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [level, setLevel] = useState<'low' | 'medium' | 'high' | 'custom'>('custom');
  const [targetKb, setTargetKb] = useState<number>(250);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    compressedBytes: Uint8Array;
    originalSize: number;
    compressedSize: number;
  } | null>(null);

  const addToast = useToastStore((state) => state.addToast);
  const locale = useLocaleStore((s) => s.locale);
  const t = TRANSLATIONS[locale].compress;

  const originalKb = file ? Math.max(50, Math.round(file.size / 1024)) : 1000;
  const minTargetKb = Math.min(30, Math.max(10, Math.round(originalKb * 0.1)));

  const handleFileSelected = async (files: File[]) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    try {
      const buffer = await f.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const fileKb = Math.max(30, Math.round(f.size / 1024));
      setFile(f);
      setPdfBytes(bytes);
      setTargetKb(Math.max(30, Math.round(fileKb * 0.5)));
      addToast({
        type: 'success',
        title: 'File Ready for Compression',
        message: `${f.name} (${formatBytes(f.size)})`,
      });
    } catch {
      addToast({
        type: 'error',
        title: 'Unable to open file',
        message: 'Could not read PDF.',
      });
    }
  };

  const handleCompress = async () => {
    if (!pdfBytes) return;
    setIsProcessing(true);
    try {
      const compRes = await compressPdf(
        pdfBytes,
        level,
        level === 'custom' ? targetKb * 1024 : undefined
      );
      setResult(compRes);

      const saved = compRes.originalSize > compRes.compressedSize
        ? Math.round(((compRes.originalSize - compRes.compressedSize) / compRes.originalSize) * 100)
        : 0;

      addToast({
        type: 'success',
        title: 'Compression Finished',
        message: `Reduced by ${saved}%. New size: ${formatBytes(compRes.compressedSize)}`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Compression Error',
        message: err?.message || 'Failed to compress document.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/10 border border-brand-gold/30 flex items-center justify-center text-brand-gold shadow-gold-glow">
          <Minimize2 className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-white mb-2">
          {t.title}
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
          {t.subtitle}
        </p>
      </div>

      {!pdfBytes ? (
        <FileUploader
          title={t.dropTitle}
          subtitle={t.dropSubtitle}
          onFilesSelected={handleFileSelected}
        />
      ) : (
        <div className="space-y-6">
          <div className="bg-[#121218] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <p className="text-sm font-bold text-white">{file?.name}</p>
                <p className="text-xs text-zinc-500">
                  {t.originalSize}: {file ? formatBytes(file.size) : ''}
                </p>
              </div>
              <button
                onClick={() => {
                  setPdfBytes(null);
                  setFile(null);
                  setResult(null);
                }}
                className="text-xs text-zinc-400 hover:text-white transition"
              >
                {t.changeFile}
              </button>
            </div>

            {/* Compression Presets + Target KB/MB Slider */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                {t.selectLevel}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setLevel('custom')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    level === 'custom'
                      ? 'border-brand-gold bg-amber-500/10 shadow-sm'
                      : 'border-white/10 bg-zinc-900/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{t.targetTitle}</span>
                    <span className="text-[10px] text-brand-gold font-bold">Slider</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{t.targetDesc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setLevel('low')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    level === 'low'
                      ? 'border-brand-gold bg-amber-500/10 shadow-sm'
                      : 'border-white/10 bg-zinc-900/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{t.lowTitle}</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">Lossless</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{t.lowDesc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setLevel('medium')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    level === 'medium'
                      ? 'border-brand-gold bg-amber-500/10 shadow-sm'
                      : 'border-white/10 bg-zinc-900/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{t.medTitle}</span>
                    <span className="text-[10px] text-brand-gold font-bold">Best</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{t.medDesc}</p>
                </button>

                <button
                  type="button"
                  onClick={() => setLevel('high')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    level === 'high'
                      ? 'border-brand-gold bg-amber-500/10 shadow-sm'
                      : 'border-white/10 bg-zinc-900/50 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{t.highTitle}</span>
                    <span className="text-[10px] text-zinc-400">Smallest</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{t.highDesc}</p>
                </button>
              </div>

              {/* Target KB/MB Size Slider */}
              {level === 'custom' && (
                <div className="mt-4 p-4 rounded-2xl bg-[#0C0C12] border border-brand-gold/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{t.targetLabel}:</span>
                    <span className="px-3 py-1 rounded-lg bg-brand-gold/15 border border-brand-gold/40 text-brand-gold font-mono font-bold text-xs">
                      {targetKb >= 1024
                        ? `${(targetKb / 1024).toFixed(2)} MB (${targetKb} KB)`
                        : `${targetKb} KB`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-zinc-500">{minTargetKb} KB</span>
                    <input
                      type="range"
                      min={minTargetKb}
                      max={originalKb}
                      step={Math.max(5, Math.round(originalKb / 100))}
                      value={targetKb}
                      onChange={(e) => setTargetKb(Number(e.target.value))}
                      className="flex-1 accent-brand-gold cursor-pointer"
                    />
                    <span className="text-[11px] font-mono text-zinc-500">
                      {originalKb >= 1024
                        ? `${(originalKb / 1024).toFixed(1)} MB`
                        : `${originalKb} KB`}
                    </span>
                  </div>

                  {/* Quick Size Preset Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[100, 200, 500, 1024, 2048]
                      .filter((kb) => kb < originalKb && kb >= minTargetKb)
                      .map((kb) => (
                        <button
                          key={kb}
                          type="button"
                          onClick={() => setTargetKb(kb)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                            targetKb === kb
                              ? 'border-brand-gold bg-brand-gold text-black font-bold'
                              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:border-white/30'
                          }`}
                        >
                          {kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`}
                        </button>
                      ))}
                  </div>

                  <p className="text-[11px] text-emerald-400/90 leading-relaxed">
                    {t.qualityNote}
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleCompress}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-brand-gold text-black font-bold text-sm hover:brightness-110 shadow-gold-glow transition active:scale-95"
          >
            <Minimize2 className="w-4 h-4" />
            <span>{t.compressBtn}</span>
          </button>
        </div>
      )}

      {/* Modals */}
      <ProcessingModal isOpen={isProcessing} statusText="Optimizing & compressing PDF..." />
      <ResultModal
        isOpen={Boolean(result)}
        onClose={() => setResult(null)}
        resultData={result?.compressedBytes || null}
        defaultFileName={file ? sanitizeFilename(file.name, 'compressed') : 'document_compressed.pdf'}
        originalSize={result?.originalSize}
        newSize={result?.compressedSize}
        onReset={() => {
          setResult(null);
          setPdfBytes(null);
          setFile(null);
        }}
      />
    </div>
  );
};
