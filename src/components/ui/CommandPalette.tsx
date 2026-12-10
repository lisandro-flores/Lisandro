import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'motion/react'
import { useLanguage } from '../../i18n/languageContext.ts'
import type { SectionId, Theme } from '../../types/portfolio.ts'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  theme: Theme
  onToggleTheme: () => void
  onNavigateSection: (sectionId: SectionId) => void
  onOpenProject: (projectId: string) => void
  onCopyEmail: () => void
}

interface CommandItem {
  id: string
  group: 'navigation' | 'projects' | 'actions'
  label: string
  meta?: string
  icon: string
  searchText: string
  skipRestoreFocus?: boolean
  run: () => void
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const SECTION_LINKS: readonly { id: keyof ReturnType<typeof useLanguage>['content']['ui']['nav']; index: string; icon: string }[] = [
  { id: 'sobre-mi', index: '01', icon: 'fa-solid fa-user' },
  { id: 'experiencia', index: '02', icon: 'fa-solid fa-briefcase' },
  { id: 'proyectos', index: '03', icon: 'fa-solid fa-diagram-project' },
  { id: 'skills', index: '04', icon: 'fa-solid fa-layer-group' },
  { id: 'formacion', index: '05', icon: 'fa-solid fa-graduation-cap' },
  { id: 'contacto', index: '06', icon: 'fa-solid fa-paper-plane' },
]

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

type CommandPaletteDialogProps = Omit<CommandPaletteProps, 'isOpen'>

function CommandPaletteDialog({
  onClose,
  theme,
  onToggleTheme,
  onNavigateSection,
  onOpenProject,
  onCopyEmail,
}: CommandPaletteDialogProps) {
  const { toggleLocale, content } = useLanguage()
  const { personal, redes, proyectos, ui } = content
  const { commandPalette: cmdUi } = ui

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const dialogRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const skipRestoreFocusRef = useRef(false)

  const allItems = useMemo<CommandItem[]>(() => {
    const cvUrl = `${import.meta.env.BASE_URL}${personal.cvPdf}`

    const navCommands: CommandItem[] = SECTION_LINKS.map((item) => ({
      id: `nav-${item.id}`,
      group: 'navigation',
      label: ui.nav[item.id],
      meta: `#${item.index}`,
      icon: item.icon,
      searchText: `${ui.nav[item.id]} ${item.id} ${item.index}`,
      skipRestoreFocus: true,
      run: () => onNavigateSection(item.id),
    }))

    const projectCommands: CommandItem[] = proyectos.map((project) => ({
      id: `project-${project.id}`,
      group: 'projects',
      label: project.nombre,
      meta: project.subtitulo,
      icon: project.visualVariant === 'screenshot' ? 'fa-solid fa-window-maximize' : 'fa-solid fa-terminal',
      searchText: `${project.nombre} ${project.subtitulo} ${project.descripcion} ${project.tags.join(' ')}`,
      skipRestoreFocus: true,
      run: () => onOpenProject(project.id),
    }))

    const actionCommands: CommandItem[] = [
      {
        id: 'action-theme',
        group: 'actions',
        label: theme === 'dark' ? cmdUi.actions.toggleThemeToLight : cmdUi.actions.toggleThemeToDark,
        meta: theme === 'dark' ? cmdUi.actions.themeMetaLight : cmdUi.actions.themeMetaDark,
        icon: theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon',
        searchText: `theme tema dark light claro oscuro ${cmdUi.actions.toggleThemeToLight} ${cmdUi.actions.toggleThemeToDark}`,
        run: onToggleTheme,
      },
      {
        id: 'action-lang',
        group: 'actions',
        label: cmdUi.actions.switchLang,
        meta: 'ES ↔ EN',
        icon: 'fa-solid fa-language',
        searchText: 'idioma language english espanol es en translate',
        run: toggleLocale,
      },
      {
        id: 'action-email',
        group: 'actions',
        label: cmdUi.actions.copyEmail,
        meta: personal.email,
        icon: 'fa-regular fa-copy',
        searchText: `email correo copy copiar ${personal.email}`,
        run: onCopyEmail,
      },
      {
        id: 'action-cv',
        group: 'actions',
        label: cmdUi.actions.viewCv,
        meta: 'PDF',
        icon: 'fa-solid fa-file-pdf',
        searchText: 'cv resume pdf curriculum descargar',
        run: () => {
          window.open(cvUrl, '_blank', 'noopener,noreferrer')
        },
      },
      {
        id: 'action-github',
        group: 'actions',
        label: cmdUi.actions.openGithub,
        meta: 'github.com/lisandro-flores',
        icon: 'fa-brands fa-github',
        searchText: 'github repo codigo open source',
        run: () => {
          window.open(redes.github, '_blank', 'noopener,noreferrer')
        },
      },
      {
        id: 'action-linkedin',
        group: 'actions',
        label: cmdUi.actions.openLinkedin,
        meta: 'linkedin.com/in/lisandro-flores',
        icon: 'fa-brands fa-linkedin',
        searchText: 'linkedin perfil contacto',
        run: () => {
          window.open(redes.linkedin, '_blank', 'noopener,noreferrer')
        },
      },
    ]

    return [...projectCommands, ...navCommands, ...actionCommands]
  }, [
    personal.cvPdf,
    personal.email,
    redes.github,
    redes.linkedin,
    proyectos,
    ui.nav,
    theme,
    cmdUi.actions,
    onNavigateSection,
    onOpenProject,
    onToggleTheme,
    toggleLocale,
    onCopyEmail,
  ])

  const filteredItems = useMemo(() => {
    const q = normalizeQuery(query)
    if (!q) return allItems
    return allItems.filter((item) => normalizeQuery(item.searchText).includes(q))
  }, [allItems, query])

  const clampedActiveIndex =
    filteredItems.length === 0 ? 0 : Math.min(activeIndex, filteredItems.length - 1)

  const executeItem = useCallback(
    (item: CommandItem) => {
      if (item.skipRestoreFocus) {
        skipRestoreFocusRef.current = true
      }
      onClose()
      item.run()
    },
    [onClose],
  )

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 15)

    return () => {
      window.clearTimeout(focusTimer)
      if (!skipRestoreFocusRef.current) {
        previousFocusRef.current?.focus()
      }
    }
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      onClose()
      return
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.stopPropagation()
      return
    }

    if (e.key === 'Tab' && dialogRef.current) {
      e.stopPropagation()
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      )
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (e.shiftKey) {
        if (!active || active === first || !dialogRef.current.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        e.preventDefault()
        first.focus()
      }
      return
    }

    if (filteredItems.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filteredItems.length)
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      const selected = filteredItems[clampedActiveIndex]
      if (selected) executeItem(selected)
    }
  }

  const groupedOrder: CommandItem['group'][] = ['projects', 'navigation', 'actions']
  const activeItem = filteredItems[clampedActiveIndex]
  const activeItemId = activeItem?.id

  useEffect(() => {
    if (!activeItemId) return
    document.getElementById(`cmd-opt-${activeItemId}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeItemId])

  return (
    <m.div
      className="cmd-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <m.div
        ref={dialogRef}
        className="cmd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={cmdUi.dialogLabel}
        onKeyDown={handleKeyDown}
        initial={{ opacity: 0, y: -16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      >
        <div className="cmd-input-row">
          <i className="fa-solid fa-terminal cmd-input-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder={cmdUi.placeholder}
            aria-label={cmdUi.placeholder}
            aria-controls="cmd-results-list"
            aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
          />
          <button
            type="button"
            className="cmd-close-btn"
            onClick={onClose}
            aria-label={cmdUi.closeAria}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <div id="cmd-results-list" className="cmd-results" role="listbox" aria-label={cmdUi.dialogLabel}>
          {filteredItems.length === 0 ? (
            <p className="cmd-empty">{cmdUi.emptyMessage}</p>
          ) : (
            groupedOrder.map((groupKey) => {
              const items = filteredItems.filter((item) => item.group === groupKey)
              if (items.length === 0) return null

              return (
                <div key={groupKey} className="cmd-group">
                  <div className="cmd-group-title">{cmdUi.groups[groupKey]}</div>
                  {items.map((item) => {
                    const globalIdx = filteredItems.findIndex((entry) => entry.id === item.id)
                    const isActive = globalIdx === clampedActiveIndex

                    return (
                      <button
                        key={item.id}
                        id={`cmd-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        className={`cmd-option ${isActive ? 'is-active' : ''}`}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={() => executeItem(item)}
                      >
                        <span className="cmd-option-icon" aria-hidden="true">
                          <i className={item.icon} />
                        </span>
                        <span className="cmd-option-main">
                          <span className="cmd-option-label">{item.label}</span>
                          {item.meta && <span className="cmd-option-meta">{item.meta}</span>}
                        </span>
                        <span className="cmd-option-enter" aria-hidden="true">
                          ↵
                        </span>
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        <div className="cmd-footer" aria-hidden="true">
          <div className="cmd-hint-group">
            <kbd className="cmd-kbd">↑↓</kbd>
            <span>{cmdUi.navHint}</span>
          </div>
          <div className="cmd-hint-group">
            <kbd className="cmd-kbd">Enter</kbd>
            <span>{cmdUi.selectHint}</span>
          </div>
          <div className="cmd-hint-group">
            <kbd className="cmd-kbd">Esc</kbd>
            <span>{cmdUi.escHint}</span>
          </div>
        </div>
      </m.div>
    </m.div>
  )
}

export function CommandPalette({ isOpen, ...rest }: CommandPaletteProps) {
  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {isOpen && <CommandPaletteDialog {...rest} />}
    </AnimatePresence>,
    document.body,
  )
}
