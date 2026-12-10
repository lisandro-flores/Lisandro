import { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react'
import { LazyMotion, domMax, MotionConfig, m, useScroll, useSpring } from 'motion/react'
import LanguageProvider from './i18n/LanguageProvider.tsx'
import { useLanguage } from './i18n/languageContext.ts'
import { portfolioData, SECTION_IDS } from './data/portfolio.ts'
import { copyTextToClipboard } from './lib/utils.ts'
import Header from './components/Header.tsx'
import Inicio from './components/Inicio.tsx'
import SobreMi from './components/SobreMi.tsx'
import Experiencia from './components/Experiencia.tsx'
import Proyectos from './components/Proyectos.tsx'
import Skills from './components/Skills.tsx'
import Formacion from './components/Formacion.tsx'
import Contacto from './components/Contacto.tsx'
import Footer from './components/Footer.tsx'
import { Toast } from './components/ui/Toast.tsx'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import type { SectionId, Theme } from './types/portfolio.ts'

const ProjectModal = lazy(() => import('./components/ProjectModal.tsx'))
const CommandPalette = lazy(() =>
  import('./components/ui/CommandPalette.tsx').then((mod) => ({
    default: mod.CommandPalette,
  })),
)

function syncThemeMeta(theme: Theme) {
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? '#f5f6f0' : '#0a0d12')
  }
}

function resolveInitialProjectId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const param = new URLSearchParams(window.location.search).get('project')
    if (!param) return null
    const exists = portfolioData.es.proyectos.some((p) => p.id === param)
    return exists ? param : null
  } catch {
    return null
  }
}

function syncProjectUrlParam(projectId: string | null) {
  try {
    const url = new URL(window.location.href)
    if (projectId) {
      url.searchParams.set('project', projectId)
    } else {
      url.searchParams.delete('project')
    }
    window.history.replaceState({}, '', url.toString())
  } catch {
    // Ignorar errores de History API en entornos restrictivos
  }
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <m.div className="scroll-progress-bar" style={{ scaleX }} />
    </div>
  )
}

function PortfolioShell() {
  const { locale, content } = useLanguage()
  const { experiencia, proyectos, personal, ui } = content

  const [theme, setTheme] = useState<Theme>(() => {
    const attr = document.documentElement.getAttribute('data-theme')
    return attr === 'light' ? 'light' : 'dark'
  })
  const [activeSection, setActiveSection] = useState<SectionId>('inicio')
  const [navSurface, setNavSurface] = useState<'default' | 'inverted'>('default')

  const [openExpIds, setOpenExpIds] = useState<string[]>(() =>
    experiencia[0]?.id ? [experiencia[0].id] : [],
  )
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(resolveInitialProjectId)
  const [hasLoadedProjectModal, setHasLoadedProjectModal] = useState<boolean>(
    () => resolveInitialProjectId() !== null,
  )
  const [modalScopeIds, setModalScopeIds] = useState<string[] | null>(null)
  const [commandOpen, setCommandOpen] = useState(false)
  const [hasLoadedCommandPalette, setHasLoadedCommandPalette] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const openCommandPalette = useCallback(() => {
    setHasLoadedCommandPalette(true)
    setCommandOpen(true)
  }, [])

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', next)
      syncThemeMeta(next)
      try {
        localStorage.setItem('theme', next)
      } catch {
        // Ignorar errores de almacenamiento en modo privado restrictivo
      }
      return next
    })
  }, [])

  // Bloqueo centralizado de scroll para evitar conflictos entre CommandPalette y ProjectModal
  const hasOverlayOpen = selectedProjectId !== null || commandOpen
  useEffect(() => {
    if (!hasOverlayOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [hasOverlayOpen])

  // Atajos globales para Command Deck (Cmd/Ctrl+K y '/')
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (selectedProjectId !== null) return
        e.preventDefault()
        setCommandOpen((prev) => {
          const next = !prev
          if (next) setHasLoadedCommandPalette(true)
          return next
        })
        return
      }

      if (e.key === '/' && !commandOpen && selectedProjectId === null) {
        const target = e.target as HTMLElement | null
        const isEditable =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        if (!isEditable) {
          e.preventDefault()
          openCommandPalette()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [commandOpen, selectedProjectId, openCommandPalette])

  // Detección de sección activa y contraste invertido de header
  useEffect(() => {
    let rafId = 0

    const updateScrollState = () => {
      rafId = 0
      const scrollY = window.scrollY
      const viewportHeight = window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      const invertedSections = document.querySelectorAll<HTMLElement>('[data-surface="inverted"]')
      const probeY = 72
      let isOverInverted = false

      invertedSections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= probeY && rect.bottom >= probeY) {
          isOverInverted = true
        }
      })

      setNavSurface((prev) => {
        const next = isOverInverted ? 'inverted' : 'default'
        return prev === next ? prev : next
      })

      if (scrollY + viewportHeight >= docHeight - 40) {
        setActiveSection('contacto')
        return
      }

      const referenceLine = scrollY + Math.min(180, viewportHeight * 0.28)
      let current: SectionId = 'inicio'

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.offsetTop <= referenceLine) {
          current = id
        }
      }

      setActiveSection(current)
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateScrollState)
    }

    updateScrollState()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const openProject = useCallback((projectId: string, scopeIds?: string[]) => {
    setHasLoadedProjectModal(true)
    setSelectedProjectId(projectId)
    setModalScopeIds(scopeIds && scopeIds.length > 0 ? scopeIds : null)
    syncProjectUrlParam(projectId)
  }, [])

  const closeProject = useCallback(() => {
    setSelectedProjectId(null)
    setModalScopeIds(null)
    syncProjectUrlParam(null)
  }, [])

  const modalProjectList = useMemo(() => {
    if (!modalScopeIds || modalScopeIds.length === 0) return proyectos
    const scoped = modalScopeIds
      .map((id) => proyectos.find((p) => p.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
    return scoped.length > 0 ? scoped : proyectos
  }, [proyectos, modalScopeIds])

  const selectedProjectIndex = useMemo(() => {
    if (!selectedProjectId) return -1
    return modalProjectList.findIndex((item) => item.id === selectedProjectId)
  }, [modalProjectList, selectedProjectId])

  const selectedProject =
    selectedProjectIndex >= 0 ? modalProjectList[selectedProjectIndex] : null

  const navigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      setSelectedProjectId((currentId) => {
        if (!currentId || modalProjectList.length <= 1) return currentId
        const idx = modalProjectList.findIndex((item) => item.id === currentId)
        if (idx === -1) return currentId
        const nextIdx =
          direction === 'next'
            ? (idx + 1) % modalProjectList.length
            : (idx - 1 + modalProjectList.length) % modalProjectList.length
        const nextId = modalProjectList[nextIdx].id
        syncProjectUrlParam(nextId)
        return nextId
      })
    },
    [modalProjectList],
  )

  const handleToggleExpItem = useCallback((id: string) => {
    setOpenExpIds((prev) => (prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]))
  }, [])

  const handleToggleAllExp = useCallback(() => {
    const allIds = experiencia.map((item) => item.id)
    setOpenExpIds((prev) => (prev.length === allIds.length ? [] : allIds))
  }, [experiencia])

  const handleJumpToExperience = useCallback((expId: string) => {
    setOpenExpIds((prev) => (prev.includes(expId) ? prev : [...prev, expId]))
    window.requestAnimationFrame(() => {
      const target =
        document.getElementById(`exp-item-${expId}`) ||
        document.getElementById('experiencia')
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const handleNavigateSection = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId)
    const el = document.getElementById(sectionId)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const handleCopyEmail = useCallback(async () => {
    await copyTextToClipboard(personal.email)
    showToast(ui.toast.emailCopied)
  }, [personal.email, showToast, ui.toast.emailCopied])

  const handleCopyProjectLink = useCallback(
    async (projectId: string) => {
      const url = new URL(window.location.href)
      url.searchParams.set('project', projectId)
      url.searchParams.set('lang', locale)
      await copyTextToClipboard(url.toString())
      showToast(ui.toast.linkCopied)
    },
    [locale, showToast, ui.toast.linkCopied],
  )

  return (
    <>
      <a href="#main" className="skip-link">
        {ui.skipToContent}
      </a>
      <ScrollProgressBar />
      <Header
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        navSurface={navSurface}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommand={openCommandPalette}
      />
      <main id="main">
        <Inicio />
        <SobreMi />
        <Experiencia
          openIds={openExpIds}
          onToggleItem={handleToggleExpItem}
          onToggleAll={handleToggleAllExp}
        />
        <Proyectos onOpenProject={openProject} />
        <Skills
          onOpenProject={(projectId) => openProject(projectId)}
          onJumpToExperience={handleJumpToExperience}
        />
        <Formacion />
        <Contacto onCopyEmail={handleCopyEmail} />
      </main>
      <Footer onOpenCommand={openCommandPalette} />

      {hasLoadedProjectModal && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            currentIndex={selectedProjectIndex}
            totalCount={modalProjectList.length}
            onClose={closeProject}
            onNavigate={navigateProject}
            onCopyLink={handleCopyProjectLink}
          />
        </Suspense>
      )}

      {hasLoadedCommandPalette && (
        <Suspense fallback={null}>
          <CommandPalette
            isOpen={commandOpen}
            onClose={() => setCommandOpen(false)}
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigateSection={handleNavigateSection}
            onOpenProject={(projectId) => openProject(projectId)}
            onCopyEmail={() => {
              void handleCopyEmail()
            }}
          />
        </Suspense>
      )}

      <Toast message={toastMessage} />
    </>
  )
}

function App() {
  return (
    <LanguageProvider>
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={240}>
            <PortfolioShell />
          </TooltipProvider>
        </MotionConfig>
      </LazyMotion>
    </LanguageProvider>
  )
}

export default App
