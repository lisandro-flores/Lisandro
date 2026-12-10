import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { cn, formatHostname } from '../lib/utils.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'
import { RollingText } from './ui/RollingText.tsx'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion.tsx'
import { Badge } from './ui/badge.tsx'
import { Button } from './ui/button.tsx'
import { Separator } from './ui/separator.tsx'

interface ExperienciaProps {
  openIds: string[]
  onToggleItem: (id: string) => void
  onToggleAll: () => void
}

function Experiencia({ openIds, onToggleItem, onToggleAll }: ExperienciaProps) {
  const { content } = useLanguage()
  const { experiencia, ui } = content
  const { sections } = ui

  const allExpanded = experiencia.length > 0 && openIds.length === experiencia.length

  const handleAccordionChange = (nextIds: string[]) => {
    const added = nextIds.filter((id) => !openIds.includes(id))
    const removed = openIds.filter((id) => !nextIds.includes(id))
    for (const id of [...added, ...removed]) {
      onToggleItem(id)
    }
  }

  return (
    <section className="experiencia" id="experiencia">
      <div className="container">
        <SectionHeader
          eyebrow={sections.experience.eyebrow}
          title={sections.experience.title}
          accent={sections.experience.accent}
          subtitle={sections.experience.subtitle}
          action={
            <Button
              type="button"
              variant="outline"
              className="btn-editorial btn-editorial-ghost"
              onClick={onToggleAll}
            >
              <RollingText text={allExpanded ? sections.collapseAll : sections.expandAll} />
              <i
                className={`fa-solid ${allExpanded ? 'fa-compress' : 'fa-expand'}`}
                aria-hidden="true"
              />
            </Button>
          }
        />

        <Accordion
          type="multiple"
          value={openIds}
          onValueChange={handleAccordionChange}
          className="ledger-list"
        >
          {experiencia.map((item, idx) => {
            const isOpen = openIds.includes(item.id)
            const num = String(idx + 1).padStart(2, '0')
            const triggerId = `exp-trigger-${item.id}`
            const panelId = `exp-panel-${item.id}`

            return (
              <AccordionItem
                key={item.id}
                value={item.id}
                id={`exp-item-${item.id}`}
                className={cn('ledger-item', isOpen && 'is-open')}
              >
                <m.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.65, 0.05, 0, 1] }}
                >
                  <AccordionTrigger
                    hideIcon
                    id={triggerId}
                    className="ledger-trigger"
                    aria-controls={panelId}
                  >
                    <span className="ledger-index" aria-hidden="true">
                      {num}
                    </span>

                    <span className="ledger-main">
                      <span className="ledger-heading-line">
                        <span className="ledger-role">{item.puesto}</span>
                        <span className="ledger-company">{item.empresa}</span>
                        {item.actual && (
                          <Badge variant="outline" className="ledger-current-pill">
                            <span className="telemetry-pulse" aria-hidden="true" />
                            <span>{sections.currentRole}</span>
                          </Badge>
                        )}
                      </span>

                      <span className="ledger-subline">
                        <span className="ledger-meta-pills">
                          <Badge
                            variant="outline"
                            className={cn('ledger-meta-pill', item.actual && 'is-live')}
                          >
                            <i className="fa-regular fa-calendar" aria-hidden="true" />
                            <span>{item.periodo}</span>
                          </Badge>
                          <Badge variant="outline" className="ledger-meta-pill">
                            <i className="fa-solid fa-location-dot" aria-hidden="true" />
                            <span>{item.ubicacion}</span>
                          </Badge>
                        </span>
                        {item.resumenMetrica && (
                          <span className="ledger-metric">{item.resumenMetrica}</span>
                        )}
                      </span>
                    </span>

                    <span className="ledger-chevron" aria-hidden="true">
                      <i className="fa-solid fa-chevron-down" />
                    </span>
                  </AccordionTrigger>

                  <AccordionContent
                    id={panelId}
                    className="ledger-panel"
                    contentClassName="ledger-panel-inner"
                  >
                    <p className="ledger-summary">{item.resumen}</p>

                    {item.metrics.length > 0 && (
                      <div className="ledger-metrics-row">
                        {item.metrics.map((metric) => (
                          <div key={metric.label} className="ledger-metric-chip">
                            <span className="ledger-metric-val">{metric.value}</span>
                            <span className="ledger-metric-lbl">{metric.label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <ul className="ledger-bullets">
                      {item.logros.map((logro) => (
                        <li key={logro}>{logro}</li>
                      ))}
                    </ul>

                    <Separator className="ledger-footer-sep" />

                    <div className="ledger-panel-footer">
                      {item.tags.length > 0 && (
                        <div className="tag-list">
                          {item.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="tag">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {item.url && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="btn-editorial btn-editorial-secondary btn-editorial-sm"
                        >
                          <a href={item.url} target="_blank" rel="noopener noreferrer">
                            <RollingText text={formatHostname(item.url)} />
                            <span className="btn-editorial-icon is-diag" aria-hidden="true">
                              <i className="fa-solid fa-arrow-up-right-from-square" />
                            </span>
                          </a>
                        </Button>
                      )}
                    </div>
                  </AccordionContent>
                </m.div>
              </AccordionItem>
            )
          })}
        </Accordion>
      </div>
    </section>
  )
}

export default Experiencia
