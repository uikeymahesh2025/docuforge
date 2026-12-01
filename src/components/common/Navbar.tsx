import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Search,
  Moon,
  Sun,
  Menu,
  X,
  FileEdit,
  Sparkles,
  ShieldCheck,
  Crown,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { MegaMenu } from './MegaMenu';
import { GlobalSearchModal } from './GlobalSearchModal';
import { useThemeStore } from '../../stores/useThemeStore';
import { useProStore } from '../../stores/useProStore';
import {
  useLocaleStore,
  SUPPORTED_LOCALES,
  buildLocalizedPath,
  stripLocalePrefix,
  SupportedLocale,
} from '../../stores/useLocaleStore';
import { TRANSLATIONS } from '../../i18n/translations';

export const Navbar: React.FC = () => {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMoreToolsOpen, setIsMoreToolsOpen] = useState(false);
  const { theme, setTheme } = useThemeStore();
  const { isPro, openUpgradeModal } = useProStore();
  const { locale, setLocale } = useLocaleStore();
  const t = TRANSLATIONS[locale];
  const location = useLocation();
  const navigate = useNavigate();
  const cleanPath = stripLocalePrefix(location.pathname);

  const handleLanguageChange = (nextLocale: SupportedLocale) => {
    setLocale(nextLocale);
    setIsLangOpen(false);
    navigate(buildLocalizedPath(location.pathname, nextLocale) + location.search);
  };

  const currentLocaleMeta =
    SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0];

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#09090C]/90 backdrop-blur-md border-b border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2">
          {/* Logo & UIKEY LABS Badge */}
          <div className="flex items-center gap-2.5 lg:gap-4 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <Link to={buildLocalizedPath('/', locale)} className="flex items-center gap-2 group shrink-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-[1px] shadow-gold-glow flex items-center justify-center shrink-0">
                  <div className="w-full h-full bg-[#0C0C10] rounded-[11px] flex items-center justify-center">
                    <span className="font-black text-xs tracking-tighter text-amber-400 group-hover:scale-110 transition-transform">
                      DF
                    </span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-1 whitespace-nowrap">
                    DocuForge <span className="text-brand-gold text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-400/10 border border-brand-gold/30">AI</span>
                  </span>
                  <span className="text-[9px] text-zinc-400 -mt-0.5 tracking-wider uppercase font-semibold whitespace-nowrap">
                    by UIKEY AI
                  </span>
                </div>
              </Link>

              <a
                href="https://uikeylabs.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-brand-gold/40 text-[11px] font-semibold text-zinc-300 hover:text-brand-gold transition shrink-0 whitespace-nowrap"
                title="Visit UIKEY LABS"
              >
                ← By UIKEY LABS
              </a>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 shrink-0">
              <button
                onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  isMegaMenuOpen
                    ? 'text-brand-gold bg-white/5'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{t.nav.allTools}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isMegaMenuOpen ? 'rotate-180 text-brand-gold' : ''
                  }`}
                />
              </button>

              <Link
                to={buildLocalizedPath('/pdf-editor', locale)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  cleanPath === '/pdf-editor'
                    ? 'text-brand-gold bg-white/5'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.nav.pdfEditor}
              </Link>

              <Link
                to={buildLocalizedPath('/merge-pdf', locale)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  cleanPath === '/merge-pdf'
                    ? 'text-brand-gold bg-white/5'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.nav.merge}
              </Link>

              <Link
                to={buildLocalizedPath('/organize-pdf', locale)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  cleanPath === '/organize-pdf'
                    ? 'text-brand-gold bg-white/5'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.nav.organize}
              </Link>

              <Link
                to={buildLocalizedPath('/compress-pdf', locale)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  cleanPath === '/compress-pdf'
                    ? 'text-brand-gold bg-white/5'
                    : 'text-zinc-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {t.nav.compress}
              </Link>

              <Link
                to={buildLocalizedPath('/wedding-studio', locale)}
                className={`hidden 2xl:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                  cleanPath.startsWith('/wedding-studio')
                    ? 'text-amber-400 bg-amber-400/10'
                    : 'text-zinc-300 hover:text-amber-300 hover:bg-white/5'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.nav.weddingStudio}</span>
              </Link>
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* 100% Client-Side Private Badge */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium tracking-wide group relative cursor-help whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.nav.privateBadge}</span>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 hidden group-hover:block z-50 w-64 p-2.5 rounded-lg bg-zinc-950/95 border border-white/10 text-[11px] text-zinc-300 shadow-2xl backdrop-blur-md pointer-events-none leading-relaxed text-center">
                <span className="font-semibold text-emerald-400 block mb-0.5">Zero Server Uploads</span>
                Your PDFs and photos are processed 100% locally in your browser's private memory.
              </div>
            </div>

            {/* More Tools (UIKEY LABS Ecosystem) Dropdown */}
            <div className="relative hidden md:block shrink-0">
              <button
                type="button"
                onClick={() => setIsMoreToolsOpen((prev) => !prev)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-200 hover:border-brand-gold/50 hover:text-brand-gold text-xs font-semibold whitespace-nowrap transition"
              >
                <span>More Tools</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {isMoreToolsOpen && (
                <div
                  onMouseLeave={() => setIsMoreToolsOpen(false)}
                  className="absolute right-0 mt-1.5 w-52 rounded-xl bg-[#121218] border border-white/10 shadow-2xl py-1.5 z-50"
                >
                  <a
                    href="https://uikeylabs.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMoreToolsOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2 text-xs text-zinc-200 hover:bg-white/5 hover:text-brand-gold transition"
                  >
                    <span>UIKEY LABS Home</span>
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </a>
                  <a
                    href="https://uikeysrt.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMoreToolsOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2 text-xs text-zinc-200 hover:bg-white/5 hover:text-brand-gold transition"
                  >
                    <span>Uikey SRT Studio</span>
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                  </a>
                </div>
              )}
            </div>

            {/* Language Switcher Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsLangOpen((prev) => !prev)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-200 hover:border-brand-gold/50 text-xs font-semibold whitespace-nowrap transition"
                aria-label="Select Language"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-brand-gold" />
                <span>{currentLocaleMeta.flag}</span>
                <span className="uppercase">{currentLocaleMeta.code}</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-1.5 w-40 rounded-xl bg-[#121218] border border-white/10 shadow-2xl py-1 z-50">
                  {SUPPORTED_LOCALES.map((loc) => (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => handleLanguageChange(loc.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs transition ${
                        locale === loc.code
                          ? 'bg-brand-gold/15 text-brand-gold font-bold'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{loc.flag}</span>
                        <span>{loc.label}</span>
                      </span>
                      <span className="text-[10px] uppercase text-zinc-500">{loc.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 text-xs whitespace-nowrap shrink-0 transition"
              title="Search tools (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">{t.nav.searchPlaceholder}</span>
              <kbd className="hidden 2xl:inline text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded border border-white/5">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition shrink-0"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Pro Upgrade / Active Button */}
            <button
              onClick={openUpgradeModal}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition shadow-sm ${
                isPro
                  ? 'bg-amber-500/15 border border-brand-gold/40 text-brand-gold shadow-gold-glow'
                  : 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-brand-gold/40 text-brand-gold hover:from-amber-500 hover:to-amber-600 hover:text-black'
              }`}
              title={isPro ? 'Pro Active Lifetime' : 'Upgrade to Pro'}
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>{isPro ? 'PRO' : 'Pro'}</span>
            </button>

            {/* Open Editor CTA Button (No Login, directly opens editor) */}
            <Link
              to={buildLocalizedPath('/pdf-editor', locale)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-400 to-amber-500 text-black hover:brightness-110 shadow-gold-glow whitespace-nowrap shrink-0 transition active:scale-95"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>{t.nav.openEditor}</span>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition shrink-0"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown */}
        <MegaMenu
          isOpen={isMegaMenuOpen}
          onClose={() => setIsMegaMenuOpen(false)}
          isMobile={false}
        />
      </header>

      {/* Mobile All Tools Drawer */}
      <MegaMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        isMobile={true}
      />

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
};
