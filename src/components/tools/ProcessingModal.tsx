import React from 'react';
import { Loader2, X, CheckCircle2 } from 'lucide-react';

export interface ProgressStage {
  label: string;
  status: 'pending' | 'active' | 'completed';
}

interface Props {
  isOpen: boolean;
  statusText?: string;
  stageSubtitle?: string;
  progress?: number; // 0 to 100
  stages?: ProgressStage[];
  onCancel?: () => void;
}

export const ProcessingModal: React.FC<Props> = ({
  isOpen,
  statusText = 'Processing document...',
  stageSubtitle,
  progress,
  stages,
  onCancel,
}) => {
  if (!isOpen) return null;

  const currentPercent = progress !== undefined ? Math.min(Math.max(Math.round(progress), 0), 100) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="w-full max-w-sm bg-[#121218] border border-brand-gold/30 rounded-3xl p-7 text-center shadow-2xl relative">
        {/* Animated Progress Ring */}
        <div className="w-16 h-16 mx-auto mb-4 relative flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-brand-gold/20 animate-ping"></div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-brand-gold/30 flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-brand-gold animate-spin" />
          </div>
        </div>

        {/* Status Heading */}
        <h3 className="text-base font-bold text-white mb-1 tracking-tight">{statusText}</h3>
        {stageSubtitle ? (
          <p className="text-xs text-amber-300/80 mb-3 font-medium">{stageSubtitle}</p>
        ) : (
          <p className="text-[11px] text-zinc-400 mb-4">100% private client-side processing</p>
        )}

        {/* Multi-stage Progress Stepper if provided */}
        {stages && stages.length > 0 && (
          <div className="mb-4 space-y-1.5 text-left bg-zinc-900/60 p-2.5 rounded-2xl border border-white/5">
            {stages.map((st, idx) => (
              <div key={idx} className="flex items-center gap-2 text-[11px]">
                {st.status === 'completed' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : st.status === 'active' ? (
                  <Loader2 className="w-3.5 h-3.5 text-brand-gold animate-spin shrink-0" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-zinc-600 shrink-0" />
                )}
                <span
                  className={
                    st.status === 'completed'
                      ? 'text-zinc-400 line-through'
                      : st.status === 'active'
                      ? 'text-white font-semibold'
                      : 'text-zinc-500'
                  }
                >
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Progress Bar & Percentage */}
        <div className="w-full mb-4">
          <div className="w-full bg-zinc-800/80 rounded-full h-2 overflow-hidden relative border border-white/5">
            {currentPercent !== null ? (
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-300 h-full transition-all duration-300 rounded-full shadow-gold-glow"
                style={{ width: `${currentPercent}%` }}
              />
            ) : (
              <div className="bg-brand-gold h-full w-1/3 rounded-full absolute animate-[translateX_1.5s_infinite_linear]" />
            )}
          </div>
          {currentPercent !== null && (
            <div className="flex justify-between items-center text-[10px] text-zinc-400 mt-1.5 px-0.5">
              <span>Progress</span>
              <span className="font-mono text-brand-gold font-bold">{currentPercent}%</span>
            </div>
          )}
        </div>

        {/* Cancel Action */}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 text-zinc-400 hover:text-zinc-100 text-xs border border-white/10 transition shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel Loading</span>
          </button>
        )}
      </div>
    </div>
  );
};
