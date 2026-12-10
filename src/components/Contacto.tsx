import { useState, useCallback, useEffect, useRef } from 'react'
import { m } from 'motion/react'
import { useLanguage } from '../i18n/languageContext.ts'
import { formatMexicoTime } from '../lib/utils.ts'
import { SectionHeader } from './ui/SectionHeader.tsx'
import { RollingText } from './ui/RollingText.tsx'
import { AnimatedShinyText } from './ui/animated-shiny-text.tsx'
import { Button } from './ui/button.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip.tsx'

interface ContactoProps {
  onCopyEmail: () => Promise<void>
}

function Contacto({ onCopyEmail }: ContactoProps) {
  const { content } = useLanguage()
  const { personal, redes, hero, ui } = content
  const { sections, contact } = ui

  const [copied, setCopied] = useState(false)
  const [mxTime, setMxTime] = useState<string>(() => formatMexicoTime())
  const timeoutRef = useRef<number | null>(null)
  const cvUrl = `${import.meta.env.BASE_URL}${personal.cvPdf}`

  const handleCopyClick = useCallback(async () => {
    await onCopyEmail()
    setCopied(true)
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setCopied(false), 2500)
  }, [onCopyEmail])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMxTime(formatMexicoTime())
    }, 30_000)

    return () => {
      window.clearInterval(timer)
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  return (
    <section className="contacto" id="contacto">
      <div className="container">
        <SectionHeader
          eyebrow={sections.contact.eyebrow}
          title={sections.contact.title}
          accent={sections.contact.accent}
        />

        <m.div
          className="contacto-poster"
          data-surface="inverted"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.65, 0.05, 0, 1] }}
        >
          <div className="poster-availability">
            <span className="telemetry-pulse" aria-hidden="true" />
            <AnimatedShinyText
              shimmerWidth={150}
              glareColorClassName="via-[#c8ff00] dark:via-[#0e5bd8]"
              className="poster-shiny-text"
            >
              {personal.ubicacion}
              {mxTime ? ` · ${mxTime} ${hero.timeZoneLabel}` : ''} · {personal.disponibilidad}
            </AnimatedShinyText>
          </div>

          <h3 className="poster-heading">
            {contact.posterHeadingBefore}{' '}
            <span className="heading-accent">{contact.posterHeadingAccent}</span>{' '}
            {contact.posterHeadingAfter}
          </h3>

          <p className="poster-lead">{contact.lead}</p>

          <div className="contacto-email-box">
            <span className="contacto-email-text">
              <i className="fa-regular fa-envelope" aria-hidden="true" />
              <span>{personal.email}</span>
            </span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  className={`copy-email-btn ${copied ? 'is-copied' : ''}`}
                  onClick={handleCopyClick}
                  aria-label={contact.copyEmailAria}
                >
                  <i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} aria-hidden="true" />
                  <span aria-live="polite">{copied ? contact.copied : contact.copy}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">{contact.copyEmailAria}</TooltipContent>
            </Tooltip>
          </div>

          <div className="contacto-actions">
            <Button asChild className="btn-editorial btn-editorial-primary">
              <a href={`mailto:${personal.email}`}>
                <RollingText text={contact.sendEmail} />
                <span className="btn-editorial-icon is-diag" aria-hidden="true">
                  <i className="fa-solid fa-paper-plane" />
                </span>
              </a>
            </Button>

            <Button asChild variant="outline" className="btn-editorial btn-editorial-secondary">
              <a href={cvUrl} target="_blank" rel="noopener noreferrer">
                <RollingText text={contact.downloadCv} />
                <span className="btn-editorial-icon is-diag" aria-hidden="true">
                  <i className="fa-solid fa-file-pdf" />
                </span>
              </a>
            </Button>

            <Button asChild variant="outline" className="btn-editorial btn-editorial-secondary">
              <a href={redes.linkedin} target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-linkedin" aria-hidden="true" />
                <RollingText text="LinkedIn" />
              </a>
            </Button>

            <Button asChild variant="outline" className="btn-editorial btn-editorial-secondary">
              <a href={redes.github} target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-github" aria-hidden="true" />
                <RollingText text="GitHub" />
              </a>
            </Button>
          </div>
        </m.div>
      </div>
    </section>
  )
}

export default Contacto
