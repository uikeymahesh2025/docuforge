import React from 'react';
import { ShieldCheck, Lock, Trash2, Cpu, Eye, FileCheck, CheckCircle2 } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-zinc-300">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/10 border border-brand-gold/30 flex items-center justify-center text-brand-gold shadow-gold-glow">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
          Privacy <span className="text-brand-gold">Policy</span>
        </h1>
        <p className="text-sm text-zinc-400 max-w-xl mx-auto">
          At UIKEY AI, privacy is our fundamental engineering architecture, not just a marketing promise.
        </p>
      </div>

      {/* Mandatory Trust Callout Banner */}
      <div className="mb-8 p-6 rounded-3xl bg-gradient-to-r from-emerald-950/50 via-zinc-900 to-black border-2 border-emerald-500/40 shadow-2xl flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider block">
            Official Privacy Guarantee
          </span>
          <p className="text-base font-bold text-white leading-relaxed">
            100% Client-Side Processing. Your documents, photos, and files are processed strictly inside your local browser and never uploaded, stored, or viewed on our servers.
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            Engineered with web standards, WebAssembly, and local memory execution for total confidential document security.
          </p>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-[#121218] border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-8 text-sm leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-brand-gold" />
            <span>1. Zero Login &amp; Zero Account System</span>
          </h2>
          <p className="text-zinc-400">
            UIKEY AI does not require user registration, email addresses, phone numbers, or passwords. There is no account database, no user profile tracking, and no cookie fingerprinting. You can open any tool and process files anonymously as a guest without friction.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-brand-gold" />
            <span>2. Browser-First Client Processing</span>
          </h2>
          <p className="text-zinc-400">
            All document operations—including PDF editing, signing, annotations, page rearranging, merging, splitting, watermarking, bates stamping, N-Up imposition, OCR, and compression—execute entirely inside your local web browser using client-side WebAssembly, pdf-lib, and modern JavaScript engines. Your document contents never touch external servers for client-handled operations.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-brand-gold" />
            <span>3. Stateless Ephemeral Fallback Handling</span>
          </h2>
          <p className="text-zinc-400">
            In the rare event an optional complex conversion requires server-side rendering fallback, the file is held strictly in ephemeral RAM only for the duration of the stream conversion. Files are never written to permanent disk storage and are instantly wiped.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-brand-gold" />
            <span>4. No Data Selling or AI Model Training</span>
          </h2>
          <p className="text-zinc-400">
            We never sell, rent, monetize, or feed your documents, invoices, or personal photos to third-party artificial intelligence models, advertisers, or analytics brokers. Your documents remain strictly private to you.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-brand-gold" />
            <span>5. Camera Permission &amp; Local Storage Usage</span>
          </h2>
          <p className="text-zinc-400">
            When you use the <strong>Document Camera Scanner</strong>, your browser requests camera permission solely to display a live viewfinder and capture document frames locally in your device&apos;s memory. Camera frames are never streamed, recorded, or uploaded to any external server. We also use browser <code className="text-brand-gold">localStorage</code> only to save interface preferences (theme, language, workspace role).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-brand-gold" />
            <span>6. Google AdSense, Cookies &amp; Advertising</span>
          </h2>
          <p className="text-zinc-400">
            To keep <strong>Uikey PDF (pdf.uikeylabs.com)</strong> free for everyone, we may display advertisements served by <strong>Google AdSense</strong> and its third-party vendors. Google uses cookies (including the DoubleClick DART cookie) to serve ads based on your prior visits to this site or other websites on the Internet.
          </p>
          <p className="text-zinc-400">
            Users may opt out of personalized advertising by visiting{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-gold underline hover:brightness-110"
            >
              Google Ads Settings
            </a>{' '}
            or{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-gold underline hover:brightness-110"
            >
              aboutads.info
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-gold" />
            <span>7. GDPR (EEA) &amp; CCPA/CPRA (California) Rights</span>
          </h2>
          <p className="text-zinc-400">
            <strong>GDPR Compliance:</strong> If you are located in the European Economic Area (EEA), you have the right to access, rectify, or request deletion of any personal data, as well as the right to withdraw cookie consent at any time. Because Uikey Labs does not store your uploaded PDFs or personal accounts on any server, there is zero stored document data to delete.
          </p>
          <p className="text-zinc-400">
            <strong>CCPA/CPRA Compliance:</strong> California residents have the right to know what personal information is collected and the right to opt out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of personal information. Uikey Labs does not sell personal data. For any privacy requests, email us at{' '}
            <a href="mailto:uikeylabs@gmail.com" className="text-brand-gold underline font-mono">
              uikeylabs@gmail.com
            </a>
            .
          </p>
        </section>

        <div className="pt-6 border-t border-white/10 text-xs text-zinc-500 flex flex-wrap items-center justify-between gap-2">
          <span>Last updated: 2026. Operated by Uikey Labs (pdf.uikeylabs.com) — GDPR, CCPA &amp; DPDP Act compliant.</span>
          <span className="text-emerald-400 font-semibold">Verified 100% Client-Side</span>
        </div>
      </div>
    </div>
  );
};
