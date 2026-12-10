import { useLanguage } from '../../i18n/languageContext.ts'
import { formatHostname } from '../../lib/utils.ts'
import type { ProjectItem } from '../../types/portfolio.ts'

interface ProjectVisualProps {
  project: ProjectItem
  mode: 'card' | 'modal'
  indexLabel?: string
  onInspect?: () => void
}

export function ProjectVisual({ project, mode, indexLabel = '01', onInspect }: ProjectVisualProps) {
  const { content } = useLanguage()
  const { projects: projectsUi } = content.ui
  const { visuals } = projectsUi

  const imageUrl = project.imagen ? `${import.meta.env.BASE_URL}${project.imagen}` : null
  const gradientId = `rtLogArea-${mode}-${project.id}`

  const renderInner = () => {
    if (project.visualVariant === 'telemetry-go') {
      return (
        <span className={`project-diagram project-diagram-go is-${mode}`}>
          <span className="diagram-topbar">
            <span className="diagram-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="diagram-badge diagram-badge-go">
              <span className="telemetry-live-dot" aria-hidden="true" />
              <i className="fa-brands fa-golang" aria-hidden="true" />
              <span>{visuals.goLiveBadge}</span>
            </span>
          </span>

          <svg
            className="telemetry-chart-svg"
            viewBox="0 0 360 72"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--pf-accent)" stopOpacity="0.46" />
                <stop offset="100%" stopColor="var(--pf-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="18"
              x2="360"
              y2="18"
              stroke="var(--diagram-grid)"
              strokeDasharray="3 4"
            />
            <line
              x1="0"
              y1="40"
              x2="360"
              y2="40"
              stroke="var(--diagram-grid)"
              strokeDasharray="3 4"
            />
            <line x1="0" y1="62" x2="360" y2="62" stroke="var(--diagram-grid)" />
            <path
              d="M0 52 C24 48, 42 36, 68 34 C92 32, 108 39, 134 23 C158 9, 182 20, 206 16 C232 12, 252 21, 278 13 C304 5, 330 14, 360 9 L360 72 L0 72 Z"
              fill={`url(#${gradientId})`}
            />
            <path
              d="M0 52 C24 48, 42 36, 68 34 C92 32, 108 39, 134 23 C158 9, 182 20, 206 16 C232 12, 252 21, 278 13 C304 5, 330 14, 360 9"
              stroke="var(--pf-accent)"
              strokeWidth="2.2"
            />
            <circle cx="278" cy="13" r="3.4" fill="var(--signal)" />
            <circle cx="356" cy="9.5" r="3.4" fill="var(--signal)" />
          </svg>

          <span className="diagram-kpis diagram-kpis-4">
            <span className="diagram-kpi">
              <span className="diagram-kpi-val is-signal">19,037/s</span>
              <span className="diagram-kpi-lbl">{visuals.goThroughputLabel}</span>
            </span>
            <span className="diagram-kpi">
              <span className="diagram-kpi-val is-primary">31 ms</span>
              <span className="diagram-kpi-lbl">{visuals.goLatencyLabel}</span>
            </span>
            <span className="diagram-kpi">
              <span className="diagram-kpi-val is-signal">0%</span>
              <span className="diagram-kpi-lbl">{visuals.goErrorsLabel}</span>
            </span>
            <span className="diagram-kpi">
              <span className="diagram-kpi-val">~46 MiB</span>
              <span className="diagram-kpi-lbl">{visuals.goMemoryLabel}</span>
            </span>
          </span>

          <span className="diagram-flow-section">
            <span className="diagram-flow-title">{visuals.goPipelineTitle}</span>
            <span className="diagram-flow-nodes">
              {visuals.goNodes.map((node, idx) => (
                <span key={node} className="diagram-node-wrap">
                  <span className="diagram-node">{node}</span>
                  {idx < visuals.goNodes.length - 1 && (
                    <i className="fa-solid fa-arrow-right diagram-arrow" aria-hidden="true" />
                  )}
                </span>
              ))}
            </span>
          </span>
        </span>
      )
    }

    if (project.visualVariant === 'pipeline-cli') {
      return (
        <span className={`project-diagram project-diagram-cli is-${mode}`}>
          <span className="diagram-topbar">
            <span className="diagram-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="diagram-badge diagram-badge-cli">
              <span className="telemetry-live-dot" aria-hidden="true" />
              <i className="fa-solid fa-terminal" aria-hidden="true" />
              <span>{visuals.cliBadge}</span>
            </span>
          </span>

          <span className="diagram-kpis diagram-kpis-3">
            <span className="diagram-kpi">
              <span className="diagram-kpi-val is-primary">4 APIs</span>
              <span className="diagram-kpi-lbl">{visuals.cliSourcesLabel}</span>
            </span>
            <span className="diagram-kpi">
              <span className="diagram-kpi-val is-signal">0 deps</span>
              <span className="diagram-kpi-lbl">{visuals.cliDepsLabel}</span>
            </span>
            <span className="diagram-kpi">
              <span className="diagram-kpi-val">Offline</span>
              <span className="diagram-kpi-lbl">{visuals.cliModeLabel}</span>
            </span>
          </span>

          <span className="diagram-flow-section">
            <span className="diagram-flow-title">{visuals.cliPipelineTitle}</span>
            <span className="diagram-flow-nodes">
              {visuals.cliNodes.map((node, idx) => (
                <span key={node} className="diagram-node-wrap">
                  <span className="diagram-node">{node}</span>
                  {idx < visuals.cliNodes.length - 1 && (
                    <i className="fa-solid fa-arrow-right diagram-arrow" aria-hidden="true" />
                  )}
                </span>
              ))}
            </span>
          </span>
        </span>
      )
    }

    if (imageUrl) {
      const host = formatHostname(project.demo || project.repositorio)
      return (
        <span className={`project-browser-frame is-${mode}`}>
          <span className="browser-topbar" aria-hidden="true">
            <span className="diagram-dots">
              <span />
              <span />
              <span />
            </span>
            {host && <span className="browser-address">{host}</span>}
          </span>
          <span className="browser-viewport">
            <img
              src={imageUrl}
              alt={`${projectsUi.screenshotAltPrefix} ${project.nombre}`}
              loading={mode === 'modal' ? 'eager' : 'lazy'}
              decoding="async"
            />
          </span>
        </span>
      )
    }

    return null
  }

  const inner = renderInner()
  if (!inner) return null

  if (mode === 'card' && onInspect) {
    return (
      <button
        type="button"
        className="proyecto-media proyecto-media-btn"
        onClick={onInspect}
        aria-label={`${projectsUi.previewAriaPrefix} ${project.nombre}`}
      >
        {inner}
        <span className="proyecto-media-curtain" aria-hidden="true">
          <span className="proyecto-media-cta">
            <span>{projectsUi.curtainInspect}</span>
            <i className="fa-solid fa-expand" />
          </span>
          <span className="proyecto-media-num">#{indexLabel}</span>
        </span>
      </button>
    )
  }

  return (
    <div
      className={`proyecto-media-modal-wrap ${
        project.visualVariant !== 'screenshot' ? 'is-diagram' : ''
      }`}
    >
      {inner}
      {mode === 'modal' && project.imagenCaption && (
        <p className="modal-media-caption">{project.imagenCaption}</p>
      )}
    </div>
  )
}
