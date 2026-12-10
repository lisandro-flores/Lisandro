import { useState, useMemo } from 'react'
import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { PROJECT_FILTER_ORDER } from '../data/portfolio.ts'
import { cn, getProjectBadgeVisual } from '../lib/utils.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'
import { RollingText } from './ui/RollingText.tsx'
import { ProjectVisual } from './ui/ProjectVisual.tsx'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs.tsx'
import { Badge } from './ui/badge.tsx'
import { Button } from './ui/button.tsx'
import { MagicCard } from './ui/magic-card.tsx'
import { BorderBeam } from './ui/border-beam.tsx'
import type { ProjectFilterKey } from '../types/portfolio.ts'

interface ProyectosProps {
  onOpenProject: (projectId: string, scopeIds: string[]) => void
}

function Proyectos({ onOpenProject }: ProyectosProps) {
  const { content } = useLanguage()
  const { proyectos, ui } = content
  const { projects: projectsUi, sections } = ui

  const [activeFilter, setActiveFilter] = useState<ProjectFilterKey>('all')

  const filterCounts = useMemo(() => {
    const counts: Record<ProjectFilterKey, number> = {
      all: proyectos.length,
      saas: 0,
      backend: 0,
      offline: 0,
      oss: 0,
    }
    for (const proyecto of proyectos) {
      for (const filtro of proyecto.filtros) {
        counts[filtro] += 1
      }
    }
    return counts
  }, [proyectos])

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return proyectos
    return proyectos.filter((proyecto) => proyecto.filtros.includes(activeFilter))
  }, [proyectos, activeFilter])

  const filteredIds = useMemo(
    () => filteredProjects.map((proyecto) => proyecto.id),
    [filteredProjects],
  )

  return (
    <section className="proyectos" id="proyectos">
      <div className="container">
        <SectionHeader
          eyebrow={sections.projects.eyebrow}
          title={sections.projects.title}
          accent={sections.projects.accent}
          subtitle={sections.projects.subtitle}
          action={
            <Tabs
              value={activeFilter}
              onValueChange={(value) => setActiveFilter(value as ProjectFilterKey)}
            >
              <TabsList className="filter-tabs" aria-label={projectsUi.filtersAriaLabel}>
                {PROJECT_FILTER_ORDER.map((filterKey) => {
                  const isActive = activeFilter === filterKey
                  return (
                    <TabsTrigger
                      key={filterKey}
                      value={filterKey}
                      className={cn('filter-tab', isActive && 'is-active')}
                    >
                      {isActive && (
                        <m.span
                          layoutId="projectFilterPill"
                          className="filter-tab-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span>
                        {projectsUi.filters[filterKey]} ({filterCounts[filterKey]})
                      </span>
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </Tabs>
          }
        />

        {filteredProjects.length === 0 ? (
          <div className="proyectos-empty">
            <p>{projectsUi.emptyMessage}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="btn-editorial btn-editorial-secondary btn-editorial-sm"
              onClick={() => setActiveFilter('all')}
            >
              {projectsUi.resetFilter}
            </Button>
          </div>
        ) : (
          <div className="proyectos-grid">
            {filteredProjects.map((proyecto, index) => {
              const badge = getProjectBadgeVisual(proyecto.tipo)
              const isFeatured =
                Boolean(proyecto.destacado) &&
                index === 0 &&
                (activeFilter === 'all' || filteredProjects.length % 2 === 1)
              const indexLabel = String(index + 1).padStart(2, '0')
              const visibleTags = proyecto.tags.slice(0, isFeatured ? 8 : 6)
              const hiddenTagCount = proyecto.tags.length - visibleTags.length
              const inspectProject = () => onOpenProject(proyecto.id, filteredIds)

              const mediaBlock = (
                <ProjectVisual
                  project={proyecto}
                  mode="card"
                  indexLabel={indexLabel}
                  onInspect={inspectProject}
                />
              )

              const contentBlock = (
                <div className="proyecto-body">
                  <div className="proyecto-header">
                    <Badge variant="outline" className={`proyecto-badge ${badge.className}`}>
                      <i className={badge.icon} aria-hidden="true" />
                      <span>{projectsUi.badges[proyecto.tipo]}</span>
                    </Badge>
                    {proyecto.destacado && (
                      <Badge variant="outline" className="proyecto-featured-tag">
                        <i className="fa-solid fa-bolt" aria-hidden="true" />
                        <span>{projectsUi.badges.featured}</span>
                      </Badge>
                    )}
                  </div>

                  <div className="proyecto-title-group">
                    <h3 className="proyecto-nombre">{proyecto.nombre}</h3>
                    <span className="proyecto-subtitulo">{proyecto.subtitulo}</span>
                  </div>

                  {proyecto.metrics.length > 0 && (
                    <div
                      className={`proyecto-kpis ${isFeatured ? 'is-featured' : ''}`}
                      aria-label={proyecto.nombre}
                    >
                      {proyecto.metrics.map((metrica) => (
                        <div key={metrica.label} className="proyecto-kpi-chip">
                          <span className="proyecto-kpi-val">{metrica.value}</span>
                          <span className="proyecto-kpi-lbl">{metrica.label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="proyecto-descripcion">{proyecto.descripcion}</p>

                  {visibleTags.length > 0 && (
                    <div className="tag-list">
                      {visibleTags.map((tag) => (
                        <Badge key={tag} variant="outline" className="tag">
                          {tag}
                        </Badge>
                      ))}
                      {hiddenTagCount > 0 && (
                        <Badge variant="outline" className="tag tag-more">
                          +{hiddenTagCount}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="proyecto-links">
                    <Button
                      type="button"
                      size="sm"
                      className="btn-editorial btn-editorial-details btn-editorial-sm"
                      onClick={inspectProject}
                    >
                      <i className="fa-solid fa-sitemap" aria-hidden="true" />
                      <RollingText text={projectsUi.viewDetails} />
                    </Button>

                    {proyecto.demo && (
                      <Button
                        asChild
                        size="sm"
                        className="btn-editorial btn-editorial-primary btn-editorial-sm"
                      >
                        <a href={proyecto.demo} target="_blank" rel="noopener noreferrer">
                          <RollingText text={projectsUi.viewDemo} />
                          <span className="btn-editorial-icon is-diag" aria-hidden="true">
                            <i className="fa-solid fa-arrow-up-right-from-square" />
                          </span>
                        </a>
                      </Button>
                    )}

                    {proyecto.repositorio && (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="btn-editorial btn-editorial-secondary btn-editorial-sm"
                      >
                        <a href={proyecto.repositorio} target="_blank" rel="noopener noreferrer">
                          <i className="fa-brands fa-github" aria-hidden="true" />
                          <RollingText text={projectsUi.viewRepo} />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )

              return (
                <m.article
                  key={`${activeFilter}-${proyecto.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  whileHover={{
                    y: -4,
                    transition: { type: 'spring', stiffness: 360, damping: 24 },
                  }}
                  transition={{
                    duration: 0.5,
                    delay: Math.min(index * 0.06, 0.24),
                    ease: [0.65, 0.05, 0, 1],
                  }}
                  className={cn('proyecto-card', isFeatured && 'proyecto-card-featured')}
                >
                  <MagicCard
                    gradientSize={isFeatured ? 340 : 260}
                    gradientFrom="var(--pf-accent)"
                    gradientTo="var(--signal)"
                    gradientColor="var(--pf-accent-soft)"
                    gradientOpacity={0.38}
                    className="proyecto-magic-shell"
                    contentClassName="proyecto-magic-inner"
                  >
                    {isFeatured ? (
                      <div className="proyecto-featured-layout">
                        {contentBlock}
                        {mediaBlock}
                      </div>
                    ) : (
                      <>
                        {mediaBlock}
                        {contentBlock}
                      </>
                    )}
                  </MagicCard>

                  {isFeatured && (
                    <BorderBeam
                      size={260}
                      duration={11}
                      borderWidth={1.6}
                      colorFrom="var(--pf-accent)"
                      colorTo="var(--signal)"
                    />
                  )}
                </m.article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Proyectos
