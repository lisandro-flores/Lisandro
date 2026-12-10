import { createContext, useContext } from 'react'
import { portfolioData } from '../data/portfolio.ts'
import type { Locale, LocalePortfolioData } from '../types/portfolio.ts'

export interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  content: LocalePortfolioData
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'es'

  try {
    const params = new URLSearchParams(window.location.search)
    const queryLang = params.get('lang')
    if (queryLang === 'en' || queryLang === 'es') {
      return queryLang
    }

    const htmlLang = document.documentElement.getAttribute('lang')
    if (htmlLang === 'en' || htmlLang === 'es') {
      return htmlLang
    }

    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'es') {
      return saved
    }
  } catch {
    return 'es'
  }

  return 'es'
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      locale: 'es',
      setLocale: () => {},
      toggleLocale: () => {},
      content: portfolioData.es,
    }
  }
  return ctx
}
