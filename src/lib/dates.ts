import { TZDate } from '@date-fns/tz'
import { differenceInCalendarDays, format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { ISODate } from '@/types/payment'

export const TIMEZONE = 'Europe/Madrid'

/** Fecha de hoy en Madrid, independientemente de la zona del navegador. */
export function todayISO(): ISODate {
  return format(TZDate.tz(TIMEZONE), 'yyyy-MM-dd')
}

/** Convierte `YYYY-MM-DD` en un Date local a medianoche (fecha de calendario pura). */
export function parseISODate(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toISODate(date: Date): ISODate {
  return format(date, 'yyyy-MM-dd')
}

export function formatDate(iso: ISODate, pattern = "d 'de' MMMM"): string {
  return format(parseISODate(iso), pattern, { locale: es })
}

export function daysUntil(iso: ISODate, from: ISODate = todayISO()): number {
  return differenceInCalendarDays(parseISODate(iso), parseISODate(from))
}

export function relativeDay(iso: ISODate, from: ISODate = todayISO()): string {
  const diff = daysUntil(iso, from)
  if (diff === 0) return 'Hoy'
  if (diff === 1) return 'Mañana'
  if (diff === -1) return 'Ayer'
  if (diff > 1) return `En ${diff} días`
  return `Hace ${Math.abs(diff)} días`
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
