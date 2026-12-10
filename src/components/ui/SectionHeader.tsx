import type { ReactNode } from 'react'
import { m } from 'motion/react'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  accent?: string
  subtitle?: string
  action?: ReactNode
}

export function SectionHeader({ eyebrow, title, accent, subtitle, action }: SectionHeaderProps) {
  return (
    <m.div
      className="section-header"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, ease: [0.65, 0.05, 0, 1] }}
    >
      <span className="section-eyebrow">
        <span className="section-eyebrow-line" aria-hidden="true" />
        <span>{eyebrow}</span>
      </span>

      <div className="section-header-row">
        <div className="section-heading-wrap">
          <h2 className="section-heading">
            {title}
            {accent ? (
              <>
                {' '}
                <span className="heading-accent">{accent}</span>
              </>
            ) : null}
          </h2>
          {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
        </div>
        {action ? <div className="section-header-action">{action}</div> : null}
      </div>
    </m.div>
  )
}
