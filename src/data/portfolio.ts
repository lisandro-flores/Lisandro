import rawData from './information.json'
import type {
  ExperienceItem,
  PortfolioDataFile,
  ProjectFilterKey,
  ProjectItem,
  SectionId,
} from '../types/portfolio.ts'

export const portfolioData: PortfolioDataFile = rawData as PortfolioDataFile

export const SECTION_IDS: readonly SectionId[] = [
  'inicio',
  'sobre-mi',
  'experiencia',
  'proyectos',
  'skills',
  'formacion',
  'contacto',
]

export const PROJECT_FILTER_ORDER: readonly ProjectFilterKey[] = [
  'all',
  'saas',
  'backend',
  'offline',
  'oss',
]

const SKILL_MATCH_TERMS: Record<string, readonly string[]> = {
  typescript: ['typescript'],
  javascript: ['javascript'],
  react: ['react 18', 'react 19', 'react'],
  angular: ['angular'],
  astro: ['astro'],
  'next.js': ['next.js', 'nextjs'],
  vite: ['vite'],
  'tailwind css': ['tailwind'],
  'react query': ['react query'],
  'indexeddb (dexie)': ['indexeddb', 'dexie'],
  capacitor: ['capacitor'],
  'html / css': ['html', 'tailwind css'],
  'node.js': ['node.js'],
  nestjs: ['nestjs'],
  express: ['express'],
  go: ['go'],
  'rest apis': ['api rest', 'rest api', 'endpoints rest', 'rest endpoints', '109 endpoints'],
  'websockets (socket.io)': ['websocket', 'websockets', 'socket.io'],
  webhooks: ['webhook', 'webhooks'],
  jwt: ['jwt'],
  rbac: ['rbac'],
  postgresql: ['postgresql', 'postgres'],
  supabase: ['supabase'],
  redis: ['redis'],
  mysql: ['mysql'],
  sql: ['postgresql', 'mysql', 'sql'],
  'prisma orm': ['prisma'],
  sequelize: ['sequelize'],
  mongodb: ['mongodb'],
  docker: ['docker'],
  linux: ['linux'],
  'oracle cloud (oci)': ['oracle cloud', 'oci'],
  traefik: ['traefik'],
  sentry: ['sentry'],
  'prometheus / grafana': ['prometheus', 'grafana'],
  'git / github': ['git', 'github', 'keystatic'],
  'ci/cd': ['ci/cd', 'github actions'],
  jest: ['jest'],
  vitest: ['vitest'],
  supertest: ['supertest'],
  cypress: ['cypress'],
  playwright: ['playwright'],
  scrum: ['scrum'],
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function escapeRegExp(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function containsTerm(haystackNormalized: string, termNormalized: string): boolean {
  if (!termNormalized) return false
  // Para términos cortos o con caracteres alfanuméricos, evitar falsos positivos (ej. "go" en "código", "vite" en "vitest")
  if (/^[a-z0-9.\-/ ]+$/.test(termNormalized)) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(termNormalized)}([^a-z0-9]|$)`)
    return pattern.test(haystackNormalized)
  }
  return haystackNormalized.includes(termNormalized)
}

function matchesAnyTerm(fields: string[], terms: readonly string[]): boolean {
  const combined = normalizeText(fields.join(' | '))
  return terms.some((term) => containsTerm(combined, normalizeText(term)))
}

export interface SkillEvidenceResult {
  skill: string
  projects: ProjectItem[]
  experiences: ExperienceItem[]
}

export function findSkillEvidence(
  skillName: string,
  experiencia: ExperienceItem[],
  proyectos: ProjectItem[],
): SkillEvidenceResult {
  const key = normalizeText(skillName)
  const terms = SKILL_MATCH_TERMS[key] ?? [key]

  // Para "React", evitamos que "React Query" u otro término falso se mezcle porque usamos frontera de palabra;
  // en nuestras listas siempre aparece React / React 18 / React 19.
  const matchedProjects = proyectos.filter((project) =>
    matchesAnyTerm(
      [
        ...project.tags,
        project.nombre,
        project.subtitulo,
        project.descripcion,
        ...project.arquitectura.map((layer) => `${layer.layer} ${layer.detail}`),
        ...project.aspectosClave,
      ],
      terms,
    ),
  )

  const matchedExperiences = experiencia.filter((exp) =>
    matchesAnyTerm(
      [...exp.tags, exp.resumen, exp.resumenMetrica, ...exp.logros],
      terms,
    ),
  )

  return {
    skill: skillName,
    projects: matchedProjects,
    experiences: matchedExperiences,
  }
}
