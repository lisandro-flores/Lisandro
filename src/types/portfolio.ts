export type Locale = 'es' | 'en'

export type Theme = 'dark' | 'light'

export type SectionId =
  | 'inicio'
  | 'sobre-mi'
  | 'experiencia'
  | 'proyectos'
  | 'skills'
  | 'formacion'
  | 'contacto'

export type ProjectType = 'saas' | 'produccion' | 'repositorio'

export type ProjectFilterKey = 'all' | 'saas' | 'backend' | 'offline' | 'oss'

export type ProjectVisualVariant = 'screenshot' | 'telemetry-go' | 'pipeline-cli'

export type SkillCategoryId = 'frontend' | 'backend' | 'databases' | 'infrastructure'

export interface PersonalInfo {
  nombre: string
  nombreCorto: string
  rol: string
  titulo: string
  fotoPerfil: string
  email: string
  ubicacion: string
  disponibilidad: string
  disponibilidadCorta: string
  hudRoleTag: string
  hudZoneTag: string
  cvPdf: string
}

export interface SocialLinks {
  linkedin: string
  github: string
}

export interface HeroMetric {
  id: string
  value: string
  unit: string
  label: string
  detail: string
}

export interface HeroContent {
  eyebrow: string
  greeting: string
  headlineLead: string
  headlineAccent: string
  summary: string
  coreStack: string[]
  coreStackAria: string
  portraitBadge: string
  timeZoneLabel: string
  metricsAria: string
  metrics: HeroMetric[]
}

export interface AboutManifesto {
  antes: string
  destacado1: string
  medio: string
  destacado2: string
  despues: string
}

export interface AboutPillar {
  code: string
  icon: string
  title: string
  description: string
  stack: string[]
}

export interface AboutContent {
  manifesto: AboutManifesto
  parrafos: string[]
  pillars: AboutPillar[]
}

export interface ExperienceMetric {
  value: string
  label: string
}

export interface ExperienceItem {
  id: string
  empresa: string
  puesto: string
  periodo: string
  ubicacion: string
  actual: boolean
  url?: string
  resumen: string
  resumenMetrica: string
  metrics: ExperienceMetric[]
  logros: string[]
  tags: string[]
}

export interface ProjectMetric {
  value: string
  label: string
}

export interface ProjectArchitectureLayer {
  layer: string
  icon: string
  detail: string
}

export interface ProjectItem {
  id: string
  nombre: string
  subtitulo: string
  descripcion: string
  contexto: string
  tipo: ProjectType
  filtros: Exclude<ProjectFilterKey, 'all'>[]
  destacado?: boolean
  visualVariant: ProjectVisualVariant
  imagen?: string
  imagenCaption?: string
  demo?: string
  repositorio?: string
  metrics: ProjectMetric[]
  arquitectura: ProjectArchitectureLayer[]
  aspectosClave: string[]
  tags: string[]
}

export interface SkillGroup {
  id: SkillCategoryId
  categoria: string
  shortLabel: string
  subtitulo: string
  items: string[]
}

export interface EducationItem {
  titulo: string
  institucion: string
  periodo: string
  detalle: string
  promedio?: string
  destacado?: boolean
}

export interface LanguageProficiency {
  idioma: string
  nivel: string
  porcentaje: number
}

export interface NavLabels {
  'sobre-mi': string
  experiencia: string
  proyectos: string
  skills: string
  formacion: string
  contacto: string
}

export interface ProjectFilterLabels {
  all: string
  saas: string
  backend: string
  offline: string
  oss: string
}

export interface ProjectBadgeLabels {
  saas: string
  produccion: string
  repositorio: string
  featured: string
}

export interface SectionHeadingCopy {
  eyebrow: string
  title: string
  accent: string
  subtitle?: string
}

export interface UiCopy {
  metaTitle: string
  metaDescription: string
  skipToContent: string
  navAriaLabel: string
  nav: NavLabels
  themeToLight: string
  themeToDark: string
  themeDarkTitle: string
  themeLightTitle: string
  langGroupAria: string
  openMenu: string
  closeMenu: string
  commandTriggerLabel: string
  commandTriggerAria: string
  heroActions: {
    projects: string
    cv: string
    contact: string
    emailAria: string
    photoAlt: string
  }
  sections: {
    about: SectionHeadingCopy
    experience: SectionHeadingCopy
    expandAll: string
    collapseAll: string
    currentRole: string
    visitPlatform: string
    projects: SectionHeadingCopy
    skills: SectionHeadingCopy
    skillsAllTab: string
    skillsTechCountUnit: string
    marqueeAria: string
    skillsHint: string
    education: SectionHeadingCopy
    languagesTitle: string
    gpaLabel: string
    honorsLabel: string
    contact: SectionHeadingCopy
  }
  projects: {
    filtersAriaLabel: string
    filters: ProjectFilterLabels
    badges: ProjectBadgeLabels
    viewDetails: string
    viewDemo: string
    viewRepo: string
    curtainInspect: string
    previewAriaPrefix: string
    screenshotAltPrefix: string
    emptyMessage: string
    resetFilter: string
    modal: {
      closeAria: string
      copyLink: string
      linkCopied: string
      metricsHeading: string
      overviewHeading: string
      architectureHeading: string
      highlightsHeading: string
      stackHeading: string
      previousProject: string
      nextProject: string
      ofSeparator: string
    }
    visuals: {
      goLiveBadge: string
      goPipelineTitle: string
      goThroughputLabel: string
      goLatencyLabel: string
      goErrorsLabel: string
      goMemoryLabel: string
      goNodes: string[]
      cliBadge: string
      cliPipelineTitle: string
      cliSourcesLabel: string
      cliDepsLabel: string
      cliModeLabel: string
      cliNodes: string[]
    }
  }
  skillsEvidence: {
    panelAriaLabel: string
    titlePrefix: string
    projectsHeading: string
    experienceHeading: string
    openCaseStudy: string
    jumpToRole: string
    generalStackNote: string
    closeAria: string
    totalMatchesLabel: string
  }
  commandPalette: {
    dialogLabel: string
    placeholder: string
    emptyMessage: string
    closeAria: string
    navHint: string
    selectHint: string
    escHint: string
    groups: {
      navigation: string
      projects: string
      actions: string
    }
    actions: {
      toggleThemeToLight: string
      toggleThemeToDark: string
      themeMetaLight: string
      themeMetaDark: string
      switchLang: string
      copyEmail: string
      viewCv: string
      openGithub: string
      openLinkedin: string
    }
  }
  toast: {
    emailCopied: string
    linkCopied: string
  }
  contact: {
    posterHeadingBefore: string
    posterHeadingAccent: string
    posterHeadingAfter: string
    lead: string
    copyEmailAria: string
    copy: string
    copied: string
    sendEmail: string
    downloadCv: string
  }
  footer: {
    taglineBefore: string
    taglineAccent: string
    navAriaLabel: string
    rights: string
    backToTop: string
    emailAria: string
    commandHint: string
  }
}

export interface LocalePortfolioData {
  personal: PersonalInfo
  redes: SocialLinks
  hero: HeroContent
  sobreMi: AboutContent
  experiencia: ExperienceItem[]
  proyectos: ProjectItem[]
  habilidades: SkillGroup[]
  formacion: EducationItem[]
  idiomas: LanguageProficiency[]
  ui: UiCopy
}

export type PortfolioDataFile = Record<Locale, LocalePortfolioData>
