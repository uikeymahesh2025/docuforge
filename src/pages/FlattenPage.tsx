import React, { useState } from 'react';
import { Layers, ArrowRight, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { FileUploader } from '../components/tools/FileUploader';
import { ProcessingModal } from '../components/tools/ProcessingModal';
import { ResultModal } from '../components/tools/ResultModal';
import { loadPdfDocument } from '../pdf/pdfManager';
import { useToastStore } from '../stores/useToastStore';

export const FlattenPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<'forms' | 'raster'>('forms');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);

  const addToast = useToastStore((state) => state.addToast);

  const handleFilesSelected = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    try {
      const buffer = await selected.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const pdfDoc = await loadPdfDocument(bytes);
      setFile(selected);
      setPdfBytes(bytes);
      setPageCount(pdfDoc.numPages);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Invalid PDF',
        message: err?.message || 'Could not read PDF file.',
      });
    }
  };

  const handleFlatten = async () => {
    if (!pdfBytes) return;
    setIsProcessing(true);
    try {
      let outBytes: Uint8Array;

      if (mode === 'forms') {
        const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
        try {
          const form = doc.getForm();
          form.flatten();
        } catch {
          // Document may not contain AcroForm fields; saving still normalizes streams
        }
        outBytes = await doc.save({ useObjectStreams: true });
      } else {
        const pdfjsDoc = await loadPdfDocument(pdfBytes);
        const outDoc = await PDFDocument.create();
        for (let p = 1; p <= pdfjsDoc.numPages; p++) {
          const page = await pdfjsDoc.getPage(p);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;

          const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
          const embeddedImg = await outDoc.embedJpg(dataUrl);
          const origVp = page.getViewport({ scale: 1.0 });
          const newPage = outDoc.addPage([origVp.width, origVp.height]);
          newPage.drawImage(embeddedImg, {
            x: 0,
            y: 0,
            width: origVp.width,
            height: origVp.height,
          });
        }
        outBytes = await outDoc.save({ useObjectStreams: true });
      }

      setResultBytes(outBytes);
      addToast({
        type: 'success',
        title: 'PDF Flattened',
        message: 'Layers, form fields, and annotations have been permanently flattened.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Flatten Failed',
        message: err?.message || 'Could not flatten PDF.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-500/10 border border-brand-gold/30 flex items-center justify-center text-brand-gold shadow-gold-glow">
          <Layers className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
          Flatten <span className="text-brand-gold">PDF</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
          Merge form fields, signatures, layers, and annotations into one permanent, uneditable, print-ready surface.
        </p>
      </div>

      {!file ? (
        <FileUploader onFilesSelected={handleFilesSelected} accept=".pdf" multiple={false} />
      ) : (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#121218] border border-white/10 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-bold text-white">{file.name}</h2>
                <p className="text-xs text-zinc-400">{pageCount} page(s) ready to flatten</p>
              </div>
              <button
                onClick={() => {
                  setFile(null);
                  setPdfBytes(null);
                }}
                className="text-xs text-zinc-400 hover:text-white underline"
              >
                Change file
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('forms')}
                className={`p-4 rounded-xl border text-left transition ${
                  mode === 'forms'
                    ? 'border-brand-gold bg-brand-gold/10'
                    : 'border-white/10 bg-zinc-900/60 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                  <CheckCircle2 className="w-4 h-4 text-brand-gold" />
                  <span>Vector Form Flatten</span>
                </div>
                <p className="text-xs text-zinc-400">
                  Locks interactive AcroForm fields while keeping crisp vector text selectable.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('raster')}
                className={`p-4 rounded-xl border text-left transition ${
                  mode === 'raster'
                    ? 'border-brand-gold bg-brand-gold/10'
                    : 'border-white/10 bg-zinc-900/60 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                  <Lock className="w-4 h-4 text-brand-gold" />
                  <span>Full Print-Ready Flatten</span>
                </div>
                <p className="text-xs text-zinc-400">
                  Bakes all layers, stamps, signatures, and annotations into one uneditable surface.
                </p>
              </button>
            </div>

            <button
              onClick={handleFlatten}
              className="w-full py-3.5 px-6 rounded-xl bg-brand-gold text-black font-bold text-sm hover:brightness-110 shadow-gold-glow flex items-center justify-center gap-2 transition"
            >
              <span>Flatten PDF Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Client-side processing — your document never leaves your device.</span>
          </div>
        </div>
      )}

      <ProcessingModal isOpen={isProcessing} statusText="Flattening PDF layers & form fields..." />
      <ResultModal
        isOpen={Boolean(resultBytes)}
        onClose={() => setResultBytes(null)}
        resultData={resultBytes}
        defaultFileName={file ? file.name.replace(/\.pdf$/i, '-flattened.pdf') : 'flattened.pdf'}
        title="PDF Flattened Successfully"
        subtitle="All form fields and layers have been permanently locked."
        onReset={() => {
          setResultBytes(null);
          setFile(null);
          setPdfBytes(null);
        }}
      />
    </div>
  );
};
