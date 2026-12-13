import { create } from 'zustand';
import { Locale, LOCALES } from '@/locales';

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  hydrateLocale: () => void;
}

const STORAGE_KEY = 'peacetweet_locale';

const readSavedLocale = (): Locale => {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Locale;
    if (saved && (saved === 'en' || saved === 'bn' || saved === 'ar')) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'en';
};

export const useLanguageStore = create<LanguageState>((set) => ({
  // Keep initial SSR & client hydration state deterministic ('en'); LanguageProvider hydrates after mount.
  locale: 'en',
  hydrateLocale: () => {
    const saved = readSavedLocale();
    set((state) => (state.locale === saved ? state : { locale: saved }));
  },
  setLocale: (locale: Locale) => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, locale);
        const dir = LOCALES[locale]?.dir || 'ltr';
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
      }
    } catch {
      // ignore
    }
    set({ locale });
  },
}));
