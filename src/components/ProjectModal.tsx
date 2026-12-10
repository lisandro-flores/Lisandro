import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { getProjectBadgeVisual } from '../lib/utils.ts'
import { ProjectVisual } from './ui/ProjectVisual.tsx'
import { Badge } from './ui/badge.tsx'
import { Button } from './ui/button.tsx'
import { Separator } from './ui/separator.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip.tsx'
import type { ProjectItem } from '../types/portfolio.ts'

interface ProjectModalProps {
  project: ProjectItem | null
  currentIndex: number
  totalCount: number
  onClose: () => void
  onNavigate: (direction: 'prev' | 'next') => void
  onCopyLink: (projectId: string) => void
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function ProjectModal({
  project,
  currentIndex,
  totalCount,
  onClose,
  onNavigate,
  onCopyLink,
}: ProjectModalProps) {
  const { content } = useLanguage()
  const { projects: projectsUi } = content.ui
  const { modal: modalUi, badges } = projectsUi

  const [copiedProjectId, setCopiedProjectId] = useState<string | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  const dialogRef = useRef<HTMLDivElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const isOpen = project !== null
  const activeProjectId = project?.id ?? null
  const isLinkCopied = Boolean(activeProjectId && copiedProjectId === activeProjectId)

  useEffect(() => {
    if (!isOpen) return

    previousFocusRef.current = document.activeElement as HTMLElement | null

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus()
    }, 20)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key === 'ArrowLeft' && totalCount > 1) {
        onNavigate('prev')
        return
      }

      if (e.key === 'ArrowRight' && totalCount > 1) {
        onNavigate('next')
        return
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        )
        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement as HTMLElement | null

        if (e.shiftKey) {
          if (
            !active ||
            active === first ||
            active === dialogRef.current ||
            !dialogRef.current.contains(active)
          ) {
            e.preventDefault()
            last.focus()
          }
        } else if (
          active === last ||
          active === dialogRef.current ||
          !dialogRef.current.contains(active)
        ) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
      const prev = previousFocusRef.current
      if (prev && prev.isConnected && prev !== document.body) {
        prev.focus()
      } else {
        document.querySelector<HTMLElement>('.cmd-trigger')?.focus()
      }
    }
  }, [isOpen, onClose, onNavigate, totalCount])

  useEffect(() => {
    if (activeProjectId && bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }
  }, [activeProjectId])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyLinkClick = () => {
    if (!project) return
    onCopyLink(project.id)
    setCopiedProjectId(project.id)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopiedProjectId(null), 2200)
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {project && (
        <m.div
          className="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <m.div
            ref={dialogRef}
            tabIndex={-1}
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          >
            <div className="project-modal-header">
              <div className="project-modal-heading">
                <div className="project-modal-badges">
                  <Badge
                    variant="outline"
                    className={`proyecto-badge ${getProjectBadgeVisual(project.tipo).className}`}
                  >
                    <i className={getProjectBadgeVisual(project.tipo).icon} aria-hidden="true" />
                    <span>{badges[project.tipo]}</span>
                  </Badge>
                  {project.destacado && (
                    <Badge variant="outline" className="proyecto-featured-tag">
                      <i className="fa-solid fa-bolt" aria-hidden="true" />
                      <span>{badges.featured}</span>
                    </Badge>
                  )}
                </div>
                <h3 id="project-modal-title" className="project-modal-title">
                  {project.nombre}
                </h3>
                <p className="project-modal-subtitle">{project.subtitulo}</p>
              </div>

              <div className="project-modal-header-actions">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={`project-modal-share ${isLinkCopied ? 'is-copied' : ''}`}
                      onClick={handleCopyLinkClick}
                      aria-label={modalUi.copyLink}
                    >
                      <i
                        className={isLinkCopied ? 'fa-solid fa-check' : 'fa-solid fa-link'}
                        aria-hidden="true"
                      />
                      <span>{isLinkCopied ? modalUi.linkCopied : modalUi.copyLink}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">{modalUi.copyLink}</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="project-modal-close"
                      onClick={onClose}
                      aria-label={modalUi.closeAria}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">{modalUi.closeAria}</TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div ref={bodyRef} className="project-modal-body">
              <ProjectVisual project={project} mode="modal" />

              <section className="modal-section" aria-label={modalUi.metricsHeading}>
                <h4 className="modal-section-title">
                  <i className="fa-solid fa-gauge-high" aria-hidden="true" />
                  <span>{modalUi.metricsHeading}</span>
                </h4>
                <div className="modal-metrics-grid">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="modal-metric-card">
                      <span className="modal-metric-value">{metric.value}</span>
                      <span className="modal-metric-label">{metric.label}</span>
                    </div>
                  ))}
                </div>
              </section>

              <Separator className="modal-section-sep" />

              <section className="modal-section">
                <h4 className="modal-section-title">
                  <i className="fa-solid fa-layer-group" aria-hidden="true" />
                  <span>{modalUi.overviewHeading}</span>
                </h4>
                <p className="modal-context-text">{project.contexto}</p>
                <p className="modal-description-text">{project.descripcion}</p>
              </section>

              <Separator className="modal-section-sep" />

              <section className="modal-section">
                <h4 className="modal-section-title">
                  <i className="fa-solid fa-sitemap" aria-hidden="true" />
                  <span>{modalUi.architectureHeading}</span>
                </h4>
                <div className="modal-architecture-grid">
                  {project.arquitectura.map((layer) => (
                    <div key={layer.layer} className="modal-arch-card">
                      <div className="modal-arch-header">
                        <span className="modal-arch-icon" aria-hidden="true">
                          <i className={layer.icon} />
                        </span>
                        <h5>{layer.layer}</h5>
                      </div>
                      <p>{layer.detail}</p>
                    </div>
                  ))}
                </div>
              </section>

              <Separator className="modal-section-sep" />

              <section className="modal-section">
                <h4 className="modal-section-title">
                  <i className="fa-solid fa-circle-check" aria-hidden="true" />
                  <span>{modalUi.highlightsHeading}</span>
                </h4>
                <ul className="modal-highlights-list">
                  {project.aspectosClave.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <Separator className="modal-section-sep" />

              <section className="modal-section">
                <h4 className="modal-section-title">
                  <i className="fa-solid fa-code" aria-hidden="true" />
                  <span>{modalUi.stackHeading}</span>
                </h4>
                <div className="tag-list modal-stack-tags">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="tag">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </section>
            </div>

            <div className="project-modal-footer">
              {totalCount > 1 && (
                <div className="modal-nav-group">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="modal-nav-btn"
                    onClick={() => onNavigate('prev')}
                    aria-label={modalUi.previousProject}
                  >
                    <i className="fa-solid fa-chevron-left" aria-hidden="true" />
                    <span>{modalUi.previousProject}</span>
                  </Button>
                  <span className="modal-nav-counter">
                    {currentIndex + 1} {modalUi.ofSeparator} {totalCount}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="modal-nav-btn"
                    onClick={() => onNavigate('next')}
                    aria-label={modalUi.nextProject}
                  >
                    <span>{modalUi.nextProject}</span>
                    <i className="fa-solid fa-chevron-right" aria-hidden="true" />
                  </Button>
                </div>
              )}

              <div className="modal-footer-actions">
                {project.demo && (
                  <Button
                    asChild
                    size="sm"
                    className="btn-editorial btn-editorial-primary btn-editorial-sm"
                  >
                    <a href={project.demo} target="_blank" rel="noopener noreferrer">
                      <span>{projectsUi.viewDemo}</span>
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                {project.repositorio && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="btn-editorial btn-editorial-secondary btn-editorial-sm"
                  >
                    <a href={project.repositorio} target="_blank" rel="noopener noreferrer">
                      <i className="fa-brands fa-github" aria-hidden="true" />
                      <span>{projectsUi.viewRepo}</span>
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export default ProjectModal
