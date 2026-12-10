import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'

function SobreMi() {
  const { content } = useLanguage()
  const { sobreMi, ui } = content
  const { manifesto, parrafos, pillars } = sobreMi

  return (
    <section className="sobre-mi" id="sobre-mi">
      <div className="container">
        <SectionHeader
          eyebrow={ui.sections.about.eyebrow}
          title={ui.sections.about.title}
          accent={ui.sections.about.accent}
        />

        <m.p
          className="manifesto-quote"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.65, 0.05, 0, 1] }}
        >
          {manifesto.antes} <span className="manifesto-accent">{manifesto.destacado1}</span>{' '}
          {manifesto.medio} <span className="manifesto-accent">{manifesto.destacado2}</span>{' '}
          {manifesto.despues}
        </m.p>

        <m.div
          className="sobre-mi-paragraphs"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.65, 0.05, 0, 1] }}
        >
          {parrafos.map((parrafo, index) => (
            <p key={index}>{parrafo}</p>
          ))}
        </m.div>

        {pillars.length > 0 && (
          <div className="dual-track-grid pillars-3-grid">
            {pillars.map((pillar, idx) => (
              <m.article
                key={pillar.code}
                className="dual-track-card"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.65, 0.05, 0, 1],
                }}
              >
                <div className="dual-track-head">
                  <span className="dual-track-code">{pillar.code}</span>
                  <span className="dual-track-icon" aria-hidden="true">
                    <i className={pillar.icon} />
                  </span>
                </div>
                <h3 className="dual-track-title">{pillar.title}</h3>
                <p className="dual-track-desc">{pillar.description}</p>
                <div className="dual-track-tags">
                  {pillar.stack.map((tech) => (
                    <span key={tech} className="dual-track-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </m.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default SobreMi
