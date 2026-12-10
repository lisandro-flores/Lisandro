import { useState, useMemo } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { findSkillEvidence } from '../data/portfolio.ts'
import { cn } from '../lib/utils.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'
import { TechMarquee } from './ui/TechMarquee.tsx'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs.tsx'
import { Badge } from './ui/badge.tsx'
import { Button } from './ui/button.tsx'
import { Separator } from './ui/separator.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip.tsx'
import type { MarqueeItem } from './ui/TechMarquee.tsx'
import type { SkillCategoryId } from '../types/portfolio.ts'

interface SkillsProps {
  onOpenProject: (projectId: string) => void
  onJumpToExperience: (expId: string) => void
}

const MARQUEE_STACK: MarqueeItem[] = [
  { label: 'TypeScript', icon: 'fa-solid fa-code' },
  { label: 'React', icon: 'fa-brands fa-react' },
  { label: 'Angular', icon: 'fa-brands fa-angular' },
  { label: 'NestJS', icon: 'fa-solid fa-server' },
  { label: 'Go', icon: 'fa-brands fa-golang' },
  { label: 'PostgreSQL', icon: 'fa-solid fa-database' },
  { label: 'Redis', icon: 'fa-solid fa-cubes' },
  { label: 'Docker', icon: 'fa-brands fa-docker' },
  { label: 'IndexedDB', icon: 'fa-solid fa-hard-drive' },
  { label: 'Astro', icon: 'fa-solid fa-rocket' },
  { label: 'Linux', icon: 'fa-brands fa-linux' },
  { label: 'CI/CD', icon: 'fa-solid fa-gears' },
]

function getCategoryIcon(id: SkillCategoryId): string {
  switch (id) {
    case 'frontend':
      return 'fa-solid fa-laptop-code'
    case 'backend':
      return 'fa-solid fa-server'
    case 'databases':
      return 'fa-solid fa-database'
    case 'infrastructure':
      return 'fa-solid fa-screwdriver-wrench'
  }
}

function getSkillIcon(item: string): string {
  const name = item.toLowerCase()
  if (name.includes('react query')) return 'fa-solid fa-arrows-spin'
  if (name.includes('react')) return 'fa-brands fa-react'
  if (name.includes('angular')) return 'fa-brands fa-angular'
  if (name.includes('node')) return 'fa-brands fa-node-js'
  if (name.includes('javascript')) return 'fa-brands fa-js'
  if (name.includes('typescript')) return 'fa-solid fa-code'
  if (name === 'go' || name.startsWith('go ') || name.endsWith(' go')) return 'fa-brands fa-golang'
  if (name.includes('html')) return 'fa-brands fa-html5'
  if (name.includes('css') && !name.includes('tailwind')) return 'fa-brands fa-css3-alt'
  if (name.includes('tailwind')) return 'fa-solid fa-wind'
  if (name.includes('astro')) return 'fa-solid fa-rocket'
  if (name.includes('vite') && !name.includes('vitest')) return 'fa-solid fa-bolt-lightning'
  if (name.includes('next')) return 'fa-solid fa-layer-group'
  if (name.includes('docker')) return 'fa-brands fa-docker'
  if (name.includes('linux')) return 'fa-brands fa-linux'
  if (name.includes('git')) return 'fa-brands fa-git-alt'
  if (name.includes('postgres') || name.includes('mysql') || name.includes('sql')) {
    return 'fa-solid fa-database'
  }
  if (name.includes('redis')) return 'fa-solid fa-cubes'
  if (name.includes('mongodb')) return 'fa-solid fa-leaf'
  if (name.includes('supabase')) return 'fa-solid fa-bolt-lightning'
  if (name.includes('prisma')) return 'fa-solid fa-gem'
  if (name.includes('sequelize')) return 'fa-solid fa-diagram-project'
  if (name.includes('websocket')) return 'fa-solid fa-arrows-rotate'
  if (name.includes('webhook')) return 'fa-solid fa-plug'
  if (name.includes('jwt') || name.includes('rbac')) return 'fa-solid fa-shield-halved'
  if (name.includes('rest')) return 'fa-solid fa-network-wired'
  if (name.includes('jest') || name.includes('vitest') || name.includes('supertest')) {
    return 'fa-solid fa-vial'
  }
  if (name.includes('cypress') || name.includes('playwright')) return 'fa-solid fa-flask-vial'
  if (name.includes('ci/cd')) return 'fa-solid fa-gears'
  if (name.includes('sentry') || name.includes('prometheus') || name.includes('grafana')) {
    return 'fa-solid fa-chart-line'
  }
  if (name.includes('cloud') || name.includes('traefik')) return 'fa-solid fa-cloud'
  if (name.includes('indexeddb') || name.includes('dexie')) return 'fa-solid fa-hard-drive'
  if (name.includes('capacitor')) return 'fa-solid fa-mobile-screen'
  if (name.includes('scrum')) return 'fa-solid fa-people-group'
  return 'fa-solid fa-check'
}

function Skills({ onOpenProject, onJumpToExperience }: SkillsProps) {
  const { content } = useLanguage()
  const { habilidades, experiencia, proyectos, ui } = content
  const { sections, skillsEvidence } = ui

  const [selectedCategory, setSelectedCategory] = useState<'all' | SkillCategoryId>('all')
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)

  const categories = useMemo(
    () => [
      { id: 'all' as const, label: sections.skillsAllTab },
      ...habilidades.map((group) => ({ id: group.id, label: group.shortLabel })),
    ],
    [habilidades, sections.skillsAllTab],
  )

  const visibleGroups =
    selectedCategory === 'all'
      ? habilidades
      : habilidades.filter((g) => g.id === selectedCategory)

  const evidenceCountBySkill = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const group of habilidades) {
      for (const item of group.items) {
        const result = findSkillEvidence(item, experiencia, proyectos)
        counts[item] = result.projects.length + result.experiences.length
      }
    }
    return counts
  }, [habilidades, experiencia, proyectos])

  const evidence = useMemo(
    () => (selectedSkill ? findSkillEvidence(selectedSkill, experiencia, proyectos) : null),
    [selectedSkill, experiencia, proyectos],
  )

  const totalMatches = evidence
    ? evidence.projects.length + evidence.experiences.length
    : 0

  return (
    <section className="skills" id="skills">
      <div className="container">
        <SectionHeader
          eyebrow={sections.skills.eyebrow}
          title={sections.skills.title}
          accent={sections.skills.accent}
          subtitle={sections.skills.subtitle}
          action={
            <Tabs
              value={selectedCategory}
              onValueChange={(value) => setSelectedCategory(value as 'all' | SkillCategoryId)}
            >
              <TabsList className="filter-tabs" aria-label={sections.skills.eyebrow}>
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat.id
                  return (
                    <TabsTrigger
                      key={cat.id}
                      value={cat.id}
                      className={cn('filter-tab', isActive && 'is-active')}
                    >
                      {isActive && (
                        <m.span
                          layoutId="skillFilterPill"
                          className="filter-tab-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span>{cat.label}</span>
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </Tabs>
          }
        />
      </div>

      <TechMarquee items={MARQUEE_STACK} ariaLabel={sections.marqueeAria} />

      <div className="container">
        <p className="skills-hint">
          <i className="fa-solid fa-crosshairs" aria-hidden="true" />
          <span>{sections.skillsHint}</span>
        </p>

        <AnimatePresence initial={false}>
          {evidence && (
            <m.aside
              key={evidence.skill}
              className="skill-evidence-panel"
              aria-label={skillsEvidence.panelAriaLabel}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.65, 0.05, 0, 1] }}
            >
              <div className="skill-evidence-header">
                <div className="skill-evidence-title-wrap">
                  <span className="skill-evidence-eyebrow">{skillsEvidence.titlePrefix}</span>
                  <h3 className="skill-evidence-name">
                    <i className={getSkillIcon(evidence.skill)} aria-hidden="true" />
                    <span>{evidence.skill}</span>
                  </h3>
                  {totalMatches > 0 && (
                    <Badge variant="outline" className="skill-evidence-count">
                      {totalMatches} {skillsEvidence.totalMatchesLabel}
                    </Badge>
                  )}
                </div>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="skill-evidence-close"
                      onClick={() => setSelectedSkill(null)}
                      aria-label={skillsEvidence.closeAria}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="left">{skillsEvidence.closeAria}</TooltipContent>
                </Tooltip>
              </div>

              <Separator className="skill-evidence-sep" />

              {totalMatches === 0 ? (
                <p className="skill-evidence-note">{skillsEvidence.generalStackNote}</p>
              ) : (
                <div className="skill-evidence-columns">
                  {evidence.projects.length > 0 && (
                    <div className="skill-evidence-col">
                      <span className="skill-evidence-group-title">
                        <i className="fa-solid fa-diagram-project" aria-hidden="true" />
                        <span>{skillsEvidence.projectsHeading}</span>
                      </span>
                      <div className="skill-evidence-list">
                        {evidence.projects.map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            className="skill-evidence-card"
                            onClick={() => onOpenProject(proj.id)}
                          >
                            <span className="skill-evidence-card-text">
                              <strong>{proj.nombre}</strong>
                              <span>{proj.subtitulo}</span>
                            </span>
                            <span className="skill-evidence-action">
                              <span>{skillsEvidence.openCaseStudy}</span>
                              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {evidence.experiences.length > 0 && (
                    <div className="skill-evidence-col">
                      <span className="skill-evidence-group-title">
                        <i className="fa-solid fa-briefcase" aria-hidden="true" />
                        <span>{skillsEvidence.experienceHeading}</span>
                      </span>
                      <div className="skill-evidence-list">
                        {evidence.experiences.map((exp) => (
                          <button
                            key={exp.id}
                            type="button"
                            className="skill-evidence-card"
                            onClick={() => onJumpToExperience(exp.id)}
                          >
                            <span className="skill-evidence-card-text">
                              <strong>{exp.empresa}</strong>
                              <span>
                                {exp.puesto} · {exp.periodo}
                              </span>
                            </span>
                            <span className="skill-evidence-action">
                              <span>{skillsEvidence.jumpToRole}</span>
                              <i className="fa-solid fa-arrow-up" aria-hidden="true" />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </m.aside>
          )}
        </AnimatePresence>

        <div className="skills-grid">
          {visibleGroups.map((grupo, idx) => (
            <m.div
              key={`${selectedCategory}-${grupo.id}`}
              className="skill-box"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.65, 0.05, 0, 1] }}
            >
              <div className="skill-box-header">
                <div className="skill-box-title-wrap">
                  <span className="skill-box-icon" aria-hidden="true">
                    <i className={getCategoryIcon(grupo.id)} />
                  </span>
                  <div>
                    <h3>{grupo.categoria}</h3>
                    <p className="skill-box-subtitle">{grupo.subtitulo}</p>
                  </div>
                </div>
                <Badge variant="outline" className="skill-count">
                  {String(grupo.items.length).padStart(2, '0')} {sections.skillsTechCountUnit}
                </Badge>
              </div>

              <ul className="skill-list">
                {grupo.items.map((item) => {
                  const isSelected = selectedSkill === item
                  const matchCount = evidenceCountBySkill[item] ?? 0
                  const tooltipLabel =
                    matchCount > 0
                      ? `${matchCount} ${skillsEvidence.totalMatchesLabel}`
                      : grupo.shortLabel

                  return (
                    <li key={item}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <m.button
                            type="button"
                            className={cn(
                              'skill-item',
                              isSelected && 'is-selected',
                              matchCount > 0 && 'has-evidence',
                            )}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedSkill((prev) => (prev === item ? null : item))}
                            whileHover={{
                              y: -2,
                              scale: 1.03,
                              transition: { type: 'spring', stiffness: 450, damping: 16 },
                            }}
                            whileTap={{ scale: 0.96 }}
                          >
                            <i className={`${getSkillIcon(item)} skill-item-icon`} aria-hidden="true" />
                            <span>{item}</span>
                            {matchCount > 0 && (
                              <span className="skill-evidence-dot" aria-hidden="true" />
                            )}
                          </m.button>
                        </TooltipTrigger>
                        <TooltipContent side="top">{tooltipLabel}</TooltipContent>
                      </Tooltip>
                    </li>
                  )
                })}
              </ul>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
