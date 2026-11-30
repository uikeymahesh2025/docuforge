import React from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpen, HelpCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { TOOLS } from '../../utils/toolsCatalog';
import { stripLocalePrefix, useLocaleStore } from '../../stores/useLocaleStore';
import { TRANSLATIONS } from '../../i18n/translations';

interface FaqItem {
  q: string;
  a: string;
}

const CUSTOM_GUIDES: Record<
  string,
  {
    intro: string;
    steps: string[];
    tips: string;
    faqs: FaqItem[];
  }
> = {
  '/scan-to-pdf': {
    intro:
      'The Uikey PDF Document Camera Scanner turns your mobile phone or laptop webcam into a fast, CamScanner-grade document scanner that runs 100% locally in your browser. Whether you are digitizing signed application forms, handwritten class notes, tax receipts, Aadhaar/PAN IDs, or multi-page legal agreements, every frame is processed directly inside your device memory with zero server uploads. Automatic edge detection locates the four corners of your paper, removes cluttered table or desk backgrounds, and applies a projective perspective warp to flatten tilted photos into crisp, rectangular, print-ready PDF pages.',
    steps: [
      'Click "Launch Camera Scanner" (or upload existing photos from your phone gallery) and grant camera permission. On mobile devices, the rear camera is prioritized automatically for sharp text capture.',
      'Hold your phone steady over the document and tap the shutter button to capture one or multiple pages in a single continuous session.',
      'Review each captured page using the 4 draggable corner handles. Click "Auto Detect" to snap the crop box to the document edges, then apply perspective straightening.',
      'Open "Edit Corners & Filters" to rotate 90° left/right, flip, fine-tune tilt (-15° to +15°), and apply Magic Scan, Crisp B&W, or Grayscale enhancement.',
      'Select your output page format (A4, US Letter, Legal, ID Card, or Custom mm/inches), choose your DPI/KB quality preset, and click "Generate PDF" to download or share directly via WhatsApp or Gmail.',
    ],
    tips:
      'For the sharpest scan results, place your document on a contrasting surface under even lighting and use the Magic Scan or B&W Document filter. Our adaptive local illumination engine automatically neutralizes shadows so dim mobile photos always print on a clean white background.',
    faqs: [
      {
        q: 'Are my scanned documents uploaded to any server?',
        a: 'No. All camera capture, edge detection, perspective warping, image filtering, and PDF generation happen 100% client-side inside your browser using HTML5 Canvas and WebAssembly.',
      },
      {
        q: 'Can I scan multiple pages into a single PDF?',
        a: 'Yes. You can capture or upload as many pages as needed in one session, reorder them with the up/down controls, edit individual pages, and export all of them as one combined PDF.',
      },
      {
        q: 'How do I control the final PDF file size in KB?',
        a: 'Before generating your PDF, choose between Low (~96 DPI for smallest KB uploads), Medium (~150 DPI balanced), or High (~300 DPI print quality) in the DPI / Quality bar.',
      },
      {
        q: 'Why does the scanner ask for camera permission?',
        a: 'Camera access is used strictly to render the live viewfinder inside your browser tab. Video frames are never recorded, transmitted, or stored externally.',
      },
    ],
  },
};

export const ToolSeoSection: React.FC = () => {
  const location = useLocation();
  const locale = useLocaleStore((s) => s.locale);
  const t = TRANSLATIONS[locale];
  const cleanPath = stripLocalePrefix(location.pathname);

  // Skip on Home, full-screen PDF Editor, and legal/static pages
  if (
    cleanPath === '/' ||
    cleanPath === '/pdf-editor' ||
    ['/about', '/privacy', '/privacy-policy', '/terms', '/refund-policy', '/contact'].includes(
      cleanPath
    )
  ) {
    return null;
  }

  const catalogMatch = TOOLS.find((item) => item.path.split('?')[0] === cleanPath);
  if (!catalogMatch) return null;

  const localizedTool = t.tools[catalogMatch.id];
  const toolName = localizedTool?.name || catalogMatch.name;
  const toolDesc = localizedTool?.description || catalogMatch.description;
  const custom = CUSTOM_GUIDES[cleanPath];

  const steps = custom?.steps || [
    `Open the ${toolName} workspace above and select or drag-and-drop your PDF or image files from your computer or mobile phone. No account, sign-up, or software installation is required.`,
    `Configure the available options for ${toolName}—such as page range, output dimensions, DPI quality, margins, or visual enhancements—to match your exact document requirements.`,
    `Run the browser-based processing engine. Because Uikey PDF executes operations locally in your browser memory, even large multi-page documents complete in seconds with complete privacy.`,
    `Preview the output summary and click "Download" to save your processed file immediately, or click "Share" to send it directly via WhatsApp, Gmail, or your device share sheet.`,
  ];

  const intro =
    custom?.intro ||
    `${toolName} on Uikey PDF (pdf.uikeylabs.com) is a fast, free, and privacy-first browser utility designed by Uikey Labs. ${toolDesc} Unlike traditional cloud PDF websites that upload your sensitive contracts, IDs, invoices, and academic papers to remote servers, Uikey PDF processes your documents directly inside your local browser memory using modern WebAssembly and PDF engines. That means zero upload wait times, zero server file retention, and total confidentiality for personal, legal, and business workflows.`;

  const tips =
    custom?.tips ||
    `Whether you are preparing documents for government portals, print shops, office reporting, or mobile sharing, ${toolName} gives you full control over output quality without watermarks or daily limits. Pair this tool with our Camera Scanner, PDF Compressor, or PDF Editor for an end-to-end document workflow right in your browser.`;

  const faqs: FaqItem[] = custom?.faqs || [
    {
      q: `Is ${toolName} free and safe to use without an account?`,
      a: `Yes. ${toolName} requires zero login or registration, and all core document processing runs locally inside your browser so your files remain private on your device.`,
    },
    {
      q: `Does Uikey PDF store my files after I use ${toolName}?`,
      a: `No. Client-side tools never upload your files to any server, and nothing is stored in our databases. Once you close or refresh the tab, your temporary workspace is cleared.`,
    },
    {
      q: `Can I use ${toolName} on my Android phone or iPhone?`,
      a: `Yes. Uikey PDF is fully responsive and PWA-ready, allowing you to install it on your mobile home screen and use ${toolName} directly on mobile Chrome or Safari.`,
    },
    {
      q: `How can I share the output PDF on WhatsApp or Gmail?`,
      a: `After processing finishes, click the "Share" button right next to "Download" to send your PDF directly through WhatsApp, Gmail, or your device's native share menu.`,
    },
  ];

  return (
    <section
      aria-label={`How to use ${toolName} and Frequently Asked Questions`}
      className="max-w-5xl mx-auto px-4 pb-16 pt-4 text-zinc-300"
    >
      <div className="bg-[#101016] border border-white/10 rounded-3xl p-6 sm:p-10 space-y-8 shadow-xl">
        {/* How to Use (~350 words) */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 border border-brand-gold/30 text-brand-gold text-[11px] font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>How to Use {toolName}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Step-by-Step Guide: {toolName}
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{intro}</p>

          <ol className="space-y-2.5 pt-1">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex items-start gap-3 text-xs text-zinc-300 leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <p>{tips}</p>
          </div>
        </div>

        {/* 4 FAQs */}
        <div className="pt-6 border-t border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-gold" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-zinc-900/70 border border-white/5 space-y-1.5"
              >
                <h4 className="text-xs sm:text-sm font-bold text-white flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                  <span>{faq.q}</span>
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
