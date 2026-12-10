import { useLanguage } from '../i18n/languageContext.ts'
import { RollingText } from './ui/RollingText.tsx'
import { Separator } from './ui/separator.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip.tsx'
import type { NavLabels } from '../types/portfolio.ts'

interface FooterProps {
  onOpenCommand: () => void
}

const FOOTER_SECTION_IDS: readonly (keyof NavLabels)[] = [
  'sobre-mi',
  'experiencia',
  'proyectos',
  'skills',
  'formacion',
  'contacto',
]

function Footer({ onOpenCommand }: FooterProps) {
  const { content } = useLanguage()
  const { personal, redes, ui } = content
  const { footer, nav } = ui
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-top">
          <p className="footer-tagline">
            {footer.taglineBefore}{' '}
            <span className="heading-accent">{footer.taglineAccent}</span>
          </p>

          <nav className="footer-links" aria-label={footer.navAriaLabel}>
            {FOOTER_SECTION_IDS.map((id) => (
              <a key={id} href={`#${id}`} className="rolling-trigger">
                <RollingText text={nav[id]} />
              </a>
            ))}
          </nav>
        </div>

        <Separator className="footer-sep" />

        <div className="footer-bottom">
          <p className="footer-copy">
            &copy; {year} {personal.nombre} · {personal.ubicacion} · {footer.rights}
          </p>

          <div className="footer-actions-row">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="footer-cmd-btn"
                  onClick={onOpenCommand}
                  aria-label={footer.commandHint}
                >
                  <i className="fa-solid fa-terminal" aria-hidden="true" />
                  <kbd aria-hidden="true">⌘K</kbd>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">{ui.commandTriggerAria}</TooltipContent>
            </Tooltip>

            <div className="footer-social">
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={redes.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-icon"
                    aria-label="LinkedIn"
                  >
                    <i className="fa-brands fa-linkedin" aria-hidden="true" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top">LinkedIn</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={redes.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-icon"
                    aria-label="GitHub"
                  >
                    <i className="fa-brands fa-github" aria-hidden="true" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top">GitHub</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={`mailto:${personal.email}`}
                    className="footer-social-icon"
                    aria-label={footer.emailAria}
                  >
                    <i className="fa-solid fa-envelope" aria-hidden="true" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top">{personal.email}</TooltipContent>
              </Tooltip>
            </div>

            <a href="#inicio" className="back-to-top rolling-trigger">
              <RollingText text={footer.backToTop} />
              <i className="fa-solid fa-arrow-up" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
