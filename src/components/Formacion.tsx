import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'
import { Badge } from './ui/badge.tsx'
import { Separator } from './ui/separator.tsx'

function Formacion() {
  const { content } = useLanguage()
  const { formacion, idiomas, ui } = content
  const { sections } = ui

  return (
    <section className="formacion" id="formacion">
      <div className="container">
        <SectionHeader
          eyebrow={sections.education.eyebrow}
          title={sections.education.title}
          accent={sections.education.accent}
        />

        <div className="credentials-ledger">
          {formacion.map((item, index) => (
            <m.article
              key={item.titulo}
              className="credential-row"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.48, delay: index * 0.08, ease: [0.65, 0.05, 0, 1] }}
            >
              <span className="credential-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="credential-body">
                <div className="credential-top">
                  <h3 className="credential-title">{item.titulo}</h3>
                  <span className="credential-dates">{item.periodo}</span>
                </div>

                <div className="credential-meta">
                  <Badge variant="outline" className="credential-inst">
                    {item.institucion}
                  </Badge>
                  {item.promedio && (
                    <Badge variant="outline" className="credential-honor">
                      {sections.gpaLabel} {item.promedio}
                    </Badge>
                  )}
                  <span>{item.detalle}</span>
                </div>
              </div>
            </m.article>
          ))}
        </div>

        {idiomas.length > 0 && (
          <>
            <Separator className="credentials-languages-sep" />
            <m.div
              className="languages-bar"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.48, delay: 0.14, ease: [0.65, 0.05, 0, 1] }}
            >
              <div className="languages-label">
                <i className="fa-solid fa-language" aria-hidden="true" />
                <span>{sections.languagesTitle}</span>
              </div>
              <ul className="idiomas-list">
                {idiomas.map((lang) => (
                  <li key={lang.idioma} className="idioma-chip-card">
                    <div className="idioma-chip-top">
                      <strong>{lang.idioma}</strong>
                      <span>· {lang.nivel}</span>
                    </div>
                    <div
                      className="idioma-bar-track"
                      role="progressbar"
                      aria-label={lang.idioma}
                      aria-valuenow={lang.porcentaje}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span
                        className="idioma-bar-fill"
                        style={{ width: `${lang.porcentaje}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </m.div>
          </>
        )}
      </div>
    </section>
  )
}

export default Formacion
