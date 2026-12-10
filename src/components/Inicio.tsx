import { useState, useEffect } from 'react'
import { useLanguage } from '../i18n/languageContext.ts'
import { formatMexicoTime, parseNumericMetric } from '../lib/utils.ts'
import { RollingText } from './ui/RollingText.tsx'
import { GridPattern } from './ui/grid-pattern.tsx'
import { AnimatedShinyText } from './ui/animated-shiny-text.tsx'
import { NumberTicker } from './ui/number-ticker.tsx'
import { BlurFade } from './ui/blur-fade.tsx'
import { ShimmerButton } from './ui/shimmer-button.tsx'
import { Button } from './ui/button.tsx'
import { Badge } from './ui/badge.tsx'

const HERO_GRID_SQUARES: Array<[number, number]> = [
  [2, 1],
  [6, 2],
  [10, 1],
  [14, 3],
  [4, 5],
  [12, 6],
  [16, 4],
]

function Inicio() {
  const { content } = useLanguage()
  const { personal, redes, hero, ui } = content
  const [mxTime, setMxTime] = useState<string>(() => formatMexicoTime())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMxTime(formatMexicoTime())
    }, 30_000)

    return () => window.clearInterval(timer)
  }, [])

  const fotoUrl = `${import.meta.env.BASE_URL}${personal.fotoPerfil}`
  const cvUrl = `${import.meta.env.BASE_URL}${personal.cvPdf}`

  return (
    <section className="inicio" id="inicio">
      <GridPattern
        width={56}
        height={56}
        squares={HERO_GRID_SQUARES}
        className="hero-grid-pattern"
      />

      <div className="inicio-inner container">
        <div className="inicio-grid">
          <BlurFade
            delay={0.04}
            duration={0.48}
            offset={10}
            blur="4px"
            direction="up"
            className="inicio-content"
          >
            <div className="telemetry-pill">
              <span className="telemetry-pulse" aria-hidden="true" />
              <AnimatedShinyText
                shimmerWidth={140}
                glareColorClassName="via-[#0e5bd8] dark:via-[#c8ff00]"
                className="telemetry-shiny-text"
              >
                {personal.ubicacion}
                {mxTime ? ` · ${mxTime} ${hero.timeZoneLabel}` : ''} · {personal.disponibilidadCorta}
              </AnimatedShinyText>
            </div>

            <span className="inicio-eyebrow">{hero.eyebrow}</span>

            <h1 className="inicio-title">
              {hero.headlineLead}
              <span className="inicio-title-accent">{hero.headlineAccent}</span>
            </h1>

            <p className="inicio-lead">{hero.summary}</p>

            <ul className="hero-core-stack" aria-label={hero.coreStackAria}>
              {hero.coreStack.map((tech) => (
                <li key={tech}>
                  <Badge variant="outline" className="hero-stack-chip">
                    {tech}
                  </Badge>
                </li>
              ))}
            </ul>

            <div className="inicio-actions">
              <ShimmerButton
                href="#proyectos"
                background="var(--pf-accent-btn)"
                shimmerColor="var(--hero-shimmer-color)"
                shimmerDuration="3.2s"
                borderRadius="999px"
                className="btn-editorial hero-shimmer-btn"
              >
                <RollingText text={ui.heroActions.projects} />
                <span className="btn-editorial-icon is-down" aria-hidden="true">
                  <i className="fa-solid fa-arrow-down" />
                </span>
              </ShimmerButton>

              <Button asChild variant="outline" className="btn-editorial btn-editorial-secondary">
                <a href={cvUrl} target="_blank" rel="noopener noreferrer">
                  <RollingText text={ui.heroActions.cv} />
                  <span className="btn-editorial-icon is-diag" aria-hidden="true">
                    <i className="fa-solid fa-arrow-up-right-from-square" />
                  </span>
                </a>
              </Button>

              <Button asChild variant="outline" className="btn-editorial btn-editorial-secondary">
                <a href="#contacto">
                  <RollingText text={ui.heroActions.contact} />
                  <span className="btn-editorial-icon is-diag" aria-hidden="true">
                    <i className="fa-solid fa-paper-plane" />
                  </span>
                </a>
              </Button>
            </div>

            <div className="inicio-social">
              <a
                href={redes.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                aria-label="LinkedIn"
              >
                <i className="fa-brands fa-linkedin" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <a
                href={redes.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                aria-label="GitHub"
              >
                <i className="fa-brands fa-github" aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={`mailto:${personal.email}`}
                className="social-pill"
                aria-label={ui.heroActions.emailAria}
              >
                <i className="fa-solid fa-envelope" aria-hidden="true" />
                <span>Email</span>
              </a>
            </div>
          </BlurFade>

          <BlurFade
            delay={0.14}
            duration={0.55}
            offset={12}
            blur="4px"
            direction="up"
            className="inicio-portrait-col"
          >
            <div className="portrait-frame">
              <div className="portrait-mask">
                <img
                  src={fotoUrl}
                  alt={ui.heroActions.photoAlt}
                  className="portrait-img"
                  width={340}
                  height={412}
                  decoding="async"
                  fetchPriority="high"
                />
                <div className="portrait-scrim" aria-hidden="true" />
                <div className="portrait-hud-top" aria-hidden="true">
                  <span className="portrait-hud-tag">{personal.hudRoleTag}</span>
                  <span className="portrait-hud-tag">{personal.hudZoneTag}</span>
                </div>
                <div className="portrait-hud-bottom" aria-hidden="true">
                  <div>
                    <div className="portrait-hud-name">{personal.nombre}</div>
                    <div className="portrait-hud-loc">{personal.ubicacion}</div>
                  </div>
                  <span className="portrait-hud-badge">{hero.portraitBadge}</span>
                </div>
              </div>
            </div>
          </BlurFade>
        </div>

        {hero.metrics.length > 0 && (
          <BlurFade
            delay={0.22}
            duration={0.52}
            offset={12}
            blur="4px"
            direction="up"
            className="hero-telemetry-strip"
            aria-label={hero.metricsAria}
          >
            {hero.metrics.map((metrica, idx) => {
              const parsed = parseNumericMetric(metrica.value)
              return (
                <div key={metrica.id} className="hero-kpi">
                  <div className="hero-kpi-value-row">
                    {parsed ? (
                      <NumberTicker
                        value={parsed.value}
                        decimalPlaces={parsed.decimalPlaces}
                        delay={0.15 + idx * 0.08}
                        className="hero-kpi-value"
                      />
                    ) : (
                      <span className="hero-kpi-value">{metrica.value}</span>
                    )}
                    <span className="hero-kpi-unit">{metrica.unit}</span>
                  </div>
                  <span className="hero-kpi-label">{metrica.label}</span>
                  <span className="hero-kpi-detail">{metrica.detail}</span>
                </div>
              )
            })}
          </BlurFade>
        )}
      </div>
    </section>
  )
}

export default Inicio
