import { create } from 'zustand';

export type SupportedLocale = 'en' | 'es' | 'de' | 'fr' | 'hi';

export const SUPPORTED_LOCALES: { code: SupportedLocale; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
];

const LOCALE_PREFIXES: SupportedLocale[] = ['es', 'de', 'fr', 'hi'];

export function getLocaleFromPathname(pathname: string): SupportedLocale {
  const seg = pathname.split('/').filter(Boolean)[0] as SupportedLocale | undefined;
  if (seg && LOCALE_PREFIXES.includes(seg)) return seg;
  return 'en';
}

export function stripLocalePrefix(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0 && LOCALE_PREFIXES.includes(parts[0] as SupportedLocale)) {
    const rest = parts.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return pathname || '/';
}

export function buildLocalizedPath(pathname: string, locale: SupportedLocale): string {
  const clean = stripLocalePrefix(pathname);
  if (locale === 'en') return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

interface LocaleState {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale:
    typeof window !== 'undefined' ? getLocaleFromPathname(window.location.pathname) : 'en',
  setLocale: (locale) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
    set({ locale });
  },
}));
