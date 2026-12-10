import { Marquee } from './marquee.tsx'

export interface MarqueeItem {
  label: string
  icon: string
}

interface TechMarqueeProps {
  items: MarqueeItem[]
  ariaLabel: string
}

export function TechMarquee({ items, ariaLabel }: TechMarqueeProps) {
  return (
    <div className="marquee-band" role="region" aria-label={ariaLabel}>
      <Marquee pauseOnHover repeat={4} className="tech-marquee-track">
        {items.map((item) => (
          <span key={item.label} className="marquee-pill">
            <i className={item.icon} aria-hidden="true" />
            <span>{item.label}</span>
            <span className="marquee-sep" aria-hidden="true" />
          </span>
        ))}
      </Marquee>
    </div>
  )
}
