import { useState, useCallback, useEffect, useRef } from 'react'
import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { RollingText } from './ui/RollingText.tsx'
import { Button } from './ui/button.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip.tsx'
import type { NavLabels, SectionId, Theme } from '../types/portfolio.ts'

interface HeaderProps {
  activeSection?: SectionId
  setActiveSection?: (id: SectionId) => void
  navSurface?: 'default' | 'inverted'
  theme: Theme
  onToggleTheme: () => void
  onOpenCommand: () => void
}

const NAV_ITEMS: readonly { id: keyof NavLabels; index: string }[] = [
  { id: 'sobre-mi', index: '01' },
  { id: 'experiencia', index: '02' },
  { id: 'proyectos', index: '03' },
  { id: 'skills', index: '04' },
  { id: 'formacion', index: '05' },
  { id: 'contacto', index: '06' },
]

function Header({
  activeSection = 'inicio',
  setActiveSection,
  navSurface = 'default',
  theme,
  onToggleTheme,
  onOpenCommand,
}: HeaderProps) {
  const { locale, setLocale, content } = useLanguage()
  const { personal, ui } = content
  const [open, setOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 961px)').matches : true,
  )
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLUListElement | null>(null)

  const toggleMenu = useCallback(() => setOpen((v) => !v), [])
  const closeMenu = useCallback(() => setOpen(false), [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 961px)')
    const onMediaChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches)
      if (e.matches) setOpen(false)
    }

    setIsDesktop(mediaQuery.matches)
    mediaQuery.addEventListener('change', onMediaChange)
    return () => mediaQuery.removeEventListener('change', onMediaChange)
  }, [])

  useEffect(() => {
    if (!open || isDesktop) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLElement>('a[href]')?.focus()
    }, 20)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleBtnRef.current?.focus()
        return
      }

      if (e.key === 'Tab' && menuRef.current) {
        const menuLinks = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>('a[href]'),
        )
        const trapElements = toggleBtnRef.current
          ? [...menuLinks, toggleBtnRef.current]
          : menuLinks
        if (trapElements.length === 0) return

        const first = trapElements[0]
        const last = trapElements[trapElements.length - 1]
        const active = document.activeElement as HTMLElement | null

        if (e.shiftKey) {
          if (!active || active === first || !trapElements.includes(active)) {
            e.preventDefault()
            last.focus()
          }
        } else if (!active || active === last || !trapElements.includes(active)) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, isDesktop])

  const themeActionLabel = theme === 'dark' ? ui.themeToLight : ui.themeToDark
  const isMobileMenuHidden = !isDesktop && !open

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={closeMenu} aria-hidden="true" />}

      <header className="header" data-nav-surface={navSurface}>
        <nav className="nav container" aria-label={ui.navAriaLabel}>
          <a
            href="#inicio"
            className="nav-logo rolling-trigger"
            onClick={() => {
              setActiveSection?.('inicio')
              closeMenu()
            }}
          >
            <span className="nav-monogram" aria-hidden="true">
              LF
            </span>
            <span className="nav-logo-text">
              <RollingText text={personal.nombreCorto} />
            </span>
          </a>

          <ul
            id="primary-menu"
            ref={menuRef}
            className={`nav-menu ${open ? 'open' : ''}`}
            aria-hidden={isMobileMenuHidden || undefined}
            inert={isMobileMenuHidden || undefined}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              const label = ui.nav[item.id]
              return (
                <li key={item.id} className="nav-item">
                  <a
                    href={`#${item.id}`}
                    className={`nav-link rolling-trigger ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      setActiveSection?.(item.id)
                      closeMenu()
                    }}
                  >
                    {isActive && (
                      <m.span
                        layoutId="activeNavPill"
                        className="nav-active-pill"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      />
                    )}
                    <span className="nav-index" aria-hidden="true">
                      {item.index}
                    </span>
                    <RollingText text={label} />
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="nav-actions">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="cmd-trigger"
                  onClick={() => {
                    closeMenu()
                    onOpenCommand()
                  }}
                  aria-label={ui.commandTriggerAria}
                >
                  <i className="fa-solid fa-terminal" aria-hidden="true" />
                  <kbd aria-hidden="true">⌘K</kbd>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{ui.commandTriggerAria}</TooltipContent>
            </Tooltip>

            <div className="lang-switcher" role="group" aria-label={ui.langGroupAria}>
              <button
                type="button"
                className={`lang-btn ${locale === 'es' ? 'is-active' : ''}`}
                aria-pressed={locale === 'es'}
                onClick={() => setLocale('es')}
              >
                ES
              </button>
              <button
                type="button"
                className={`lang-btn ${locale === 'en' ? 'is-active' : ''}`}
                aria-pressed={locale === 'en'}
                onClick={() => setLocale('en')}
              >
                EN
              </button>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="theme-toggle"
                  aria-label={themeActionLabel}
                  aria-pressed={theme === 'dark'}
                  onClick={onToggleTheme}
                >
                  {theme === 'dark' ? (
                    <i className="fa-solid fa-moon" aria-hidden="true" />
                  ) : (
                    <i className="fa-solid fa-sun" aria-hidden="true" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{themeActionLabel}</TooltipContent>
            </Tooltip>

            <Button
              ref={toggleBtnRef}
              type="button"
              variant="ghost"
              size="icon"
              className="nav-toggle"
              aria-label={open ? ui.closeMenu : ui.openMenu}
              aria-controls="primary-menu"
              aria-expanded={open}
              onClick={toggleMenu}
            >
              <span className="sr-only">{open ? ui.closeMenu : ui.openMenu}</span>
              <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true" />
            </Button>
          </div>
        </nav>
      </header>
    </>
  )
}

export default Header
