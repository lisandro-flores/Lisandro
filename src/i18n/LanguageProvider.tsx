import { useState, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { portfolioData } from '../data/portfolio.ts'
import { LanguageContext, resolveInitialLocale } from './languageContext.ts'
import type { Locale } from '../types/portfolio.ts'

interface LanguageProviderProps {
  children: ReactNode
}

function persistLocale(next: Locale) {
  try {
    localStorage.setItem('lang', next)
    const url = new URL(window.location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      window.history.replaceState({}, '', url.toString())
    }
  } catch {
    // Ignorar errores de almacenamiento o History API en entornos restrictivos
  }
}

function LanguageProvider({ children }: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(resolveInitialLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    persistLocale(next)
  }, [])

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'es' ? 'en' : 'es'
      persistLocale(next)
      return next
    })
  }, [])

  const content = portfolioData[locale]

  useEffect(() => {
    document.documentElement.setAttribute('lang', locale)
    document.title = content.ui.metaTitle

    const descMeta = document.querySelector('meta[name="description"]')
    if (descMeta) {
      descMeta.setAttribute('content', content.ui.metaDescription)
    }
  }, [locale, content.ui.metaTitle, content.ui.metaDescription])

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      content,
    }),
    [locale, setLocale, toggleLocale, content],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export default LanguageProvider
