import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Lock } from 'lucide-react';
import { useLocaleStore, buildLocalizedPath } from '../../stores/useLocaleStore';
import { TRANSLATIONS } from '../../i18n/translations';

export const Footer: React.FC = () => {
  const locale = useLocaleStore((s) => s.locale);
  const t = TRANSLATIONS[locale];
  const lp = (path: string) => buildLocalizedPath(path, locale);

  return (
    <footer className="bg-[#070709] border-t border-white/10 text-zinc-400 text-xs">
      {/* Value Badges Banner */}
      <div className="border-b border-white/5 bg-[#0A0A0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-brand-gold shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-zinc-200">100% Private & Stateless</p>
              <p className="text-zinc-500 text-[11px]">Your documents never leave your browser for local tools.</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-brand-gold shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-zinc-200">Instant Processing</p>
              <p className="text-zinc-500 text-[11px]">No queues, no registration, no subscription walls.</p>
            </div>
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-brand-gold shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-zinc-200">Zero Account System</p>
              <p className="text-zinc-500 text-[11px]">No emails, no passwords, no personal data stored.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
        {/* Brand Column */}
        <div className="col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-gold flex items-center justify-center text-black font-black text-xs">
              DF
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-white tracking-tight leading-none">
                DocuForge <span className="text-brand-gold">AI</span>
              </span>
              <span className="text-[10px] text-zinc-400 font-semibold tracking-wider uppercase mt-0.5">
                by UIKEY AI
              </span>
            </div>
          </div>
          <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
            {t.footer.tagline}
          </p>
          <div className="pt-2 flex items-center gap-2 text-zinc-500 text-[11px]">
            <span>pdf.uikeylabs.com • uikeylabs@gmail.com</span>
          </div>
        </div>

        {/* Popular Tools */}
        <div className="space-y-2">
          <p className="font-semibold text-zinc-200 text-xs uppercase tracking-wider">{t.footer.topTools}</p>
          <ul className="space-y-1.5 text-zinc-400">
            <li><Link to={lp('/pdf-editor')} className="hover:text-brand-gold transition">PDF Editor</Link></li>
            <li><Link to={lp('/photo-proofing')} className="hover:text-brand-gold transition">Photo Proofing</Link></li>
            <li><Link to={lp('/merge-pdf')} className="hover:text-brand-gold transition">Merge PDF</Link></li>
            <li><Link to={lp('/split-pdf')} className="hover:text-brand-gold transition">Split PDF</Link></li>
            <li><Link to={lp('/compress-pdf')} className="hover:text-brand-gold transition">Compress PDF</Link></li>
            <li><Link to={lp('/repair-pdf')} className="hover:text-brand-gold transition">Repair PDF</Link></li>
            <li><Link to={lp('/add-watermark')} className="hover:text-brand-gold transition">Watermark PDF</Link></li>
          </ul>
        </div>

        {/* Conversions */}
        <div className="space-y-2">
          <p className="font-semibold text-zinc-200 text-xs uppercase tracking-wider">{t.footer.convert}</p>
          <ul className="space-y-1.5 text-zinc-400">
            <li><Link to={lp('/scan-to-pdf')} className="hover:text-brand-gold transition">Camera Scanner</Link></li>
            <li><Link to={lp('/pdf-to-images')} className="hover:text-brand-gold transition">PDF to Images</Link></li>
            <li><Link to={lp('/image-to-pdf')} className="hover:text-brand-gold transition">Image to PDF</Link></li>
            <li><Link to={lp('/pdf-to-word')} className="hover:text-brand-gold transition">PDF to Word</Link></li>
            <li><Link to={lp('/word-to-pdf')} className="hover:text-brand-gold transition">Word to PDF</Link></li>
            <li><Link to={lp('/pdf-to-text')} className="hover:text-brand-gold transition">PDF to Text</Link></li>
          </ul>
        </div>

        {/* Company & Legal */}
        <div className="space-y-2">
          <p className="font-semibold text-zinc-200 text-xs uppercase tracking-wider">{t.footer.legalTrust}</p>
          <ul className="space-y-1.5 text-zinc-400">
            <li><Link to={lp('/about')} className="hover:text-brand-gold transition">{t.footer.aboutUs}</Link></li>
            <li><Link to={lp('/privacy-policy')} className="hover:text-brand-gold transition">{t.footer.privacyPolicy}</Link></li>
            <li><Link to={lp('/terms')} className="hover:text-brand-gold transition">{t.footer.terms}</Link></li>
            <li><Link to={lp('/contact')} className="hover:text-brand-gold transition">{t.footer.contactUs}</Link></li>
            <li><Link to={lp('/refund-policy')} className="hover:text-brand-gold transition">{t.footer.refundPolicy}</Link></li>
          </ul>
        </div>

        {/* More by UIKEY LABS */}
        <div className="space-y-2">
          <p className="font-semibold text-zinc-200 text-xs uppercase tracking-wider">More by UIKEY LABS</p>
          <ul className="space-y-1.5 text-zinc-400">
            <li>
              <a href="https://uikeylabs.com/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition">
                UIKEY LABS Home
              </a>
            </li>
            <li>
              <a href="https://pdf.uikeylabs.com/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition">
                Uikey PDF
              </a>
            </li>
            <li>
              <a href="https://uikeysrt.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition">
                Uikey SRT Studio
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright & Trust Badge */}
      <div className="border-t border-white/5 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-[11px] text-zinc-500">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <p>© 2026 DocuForge by UIKEY AI. All rights reserved.</p>
            <span className="hidden sm:inline text-zinc-700">•</span>
            {/* 100% Local Browser Privacy Badge */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              <span>100% Local Browser Privacy</span>
            </div>
          </div>
          <p className="flex items-center gap-1">
            Built with modern web standards • Zero trackers • Zero databases
          </p>
        </div>
      </div>
    </footer>
  );
};
