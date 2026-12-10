import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ProjectType } from '../types/portfolio.ts'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseNumericMetric(raw: string): { value: number; decimalPlaces: number } | null {
  const normalized = raw.replace(/,/g, '').trim()
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null
  const value = Number(normalized)
  if (!Number.isFinite(value)) return null
  const decimalPart = normalized.split('.')[1]
  return {
    value,
    decimalPlaces: decimalPart ? decimalPart.length : 0,
  }
}

export function formatMexicoTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Mexico_City',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return ''
  }
}

export function formatHostname(url?: string): string {
  if (!url) return ''
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

export function getProjectBadgeVisual(tipo: ProjectType): { icon: string; className: string } {
  switch (tipo) {
    case 'saas':
      return { icon: 'fa-solid fa-rocket', className: 'badge-saas' }
    case 'produccion':
      return { icon: 'fa-solid fa-globe', className: 'badge-produccion' }
    case 'repositorio':
      return { icon: 'fa-solid fa-code-branch', className: 'badge-repositorio' }
  }
}

export async function copyTextToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }
}
