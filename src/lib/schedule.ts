import { addDays, addMonths, addWeeks, addYears } from 'date-fns'
import type { Charge, ISODate, Payment } from '@/types/payment'
import { parseISODate, toISODate } from './dates'

const MAX_ITERATIONS = 5000

/**
 * Fecha del cobro n-ésimo a partir del ancla (`nextChargeDate`).
 * Se calcula siempre desde el ancla para no perder el día del mes
 * (31 ene → 28 feb → 31 mar, en lugar de arrastrar el 28).
 */
function nthCharge(p: Payment, anchor: Date, n: number): Date {
  switch (p.frequency) {
    case 'monthly':
      return addMonths(anchor, n)
    case 'yearly':
      return addYears(anchor, n)
    case 'custom': {
      const every = Math.max(1, p.customEvery ?? 1)
      if (p.customUnit === 'day') return addDays(anchor, n * every)
      if (p.customUnit === 'week') return addWeeks(anchor, n * every)
      return addMonths(anchor, n * every)
    }
  }
}

/** Número máximo de cobros que quedan (cuotas en financiaciones). */
function maxCharges(p: Payment): number {
  if (p.type === 'financing' && p.remainingInstallments != null) return p.remainingInstallments
  return Infinity
}

/**
 * Cobros pasados estimados (anteriores a `nextChargeDate`), hasta la fecha de alta
 * y, en financiaciones, sin superar las cuotas ya pagadas.
 */
function pastChargeDates(p: Payment, start: Date, end: Date): ISODate[] {
  const anchor = parseISODate(p.nextChargeDate)
  const created = parseISODate(p.createdAt.slice(0, 10))
  const maxPast = p.type === 'financing' ? Math.max(0, (p.totalInstallments ?? 0) - (p.remainingInstallments ?? 0)) : Infinity
  const result: ISODate[] = []
  for (let n = 1; n <= maxPast && n < MAX_ITERATIONS; n++) {
    const d = nthCharge(p, anchor, -n)
    if (d < start || d < created) break
    if (d <= end) result.push(toISODate(d))
  }
  return result.reverse()
}

/** Cobros de un pago entre dos fechas (inclusive), sin tener en cuenta su estado. */
export function chargeDatesBetween(p: Payment, from: ISODate, to: ISODate, includePast = false): ISODate[] {
  const anchor = parseISODate(p.nextChargeDate)
  const start = parseISODate(from)
  const end = parseISODate(to)
  const limit = p.endDate ? parseISODate(p.endDate) : null
  const max = maxCharges(p)
  const result: ISODate[] = includePast ? pastChargeDates(p, start, end) : []

  for (let n = 0; n < max && n < MAX_ITERATIONS; n++) {
    const d = nthCharge(p, anchor, n)
    if (d > end || (limit && d > limit)) break
    if (d >= start) result.push(toISODate(d))
  }
  return result
}

/** Primer cobro igual o posterior a `from`, o null si ya no quedan. */
export function nextChargeFrom(p: Payment, from: ISODate): ISODate | null {
  const anchor = parseISODate(p.nextChargeDate)
  const start = parseISODate(from)
  const limit = p.endDate ? parseISODate(p.endDate) : null
  const max = maxCharges(p)

  for (let n = 0; n < max && n < MAX_ITERATIONS; n++) {
    const d = nthCharge(p, anchor, n)
    if (limit && d > limit) return null
    if (d >= start) return toISODate(d)
  }
  return null
}

/** Fecha de la última cuota de una financiación. */
export function lastInstallmentDate(p: Payment): ISODate | null {
  if (p.type !== 'financing' || !p.remainingInstallments) return null
  return toISODate(nthCharge(p, parseISODate(p.nextChargeDate), p.remainingInstallments - 1))
}

/** Coste mensual equivalente, para el total comprometido. */
export function monthlyEquivalent(p: Payment): number {
  switch (p.frequency) {
    case 'monthly':
      return p.amount
    case 'yearly':
      return p.amount / 12
    case 'custom': {
      const every = Math.max(1, p.customEvery ?? 1)
      if (p.customUnit === 'day') return (p.amount * 30.4375) / every
      if (p.customUnit === 'week') return (p.amount * 4.348) / every
      return p.amount / every
    }
  }
}

/**
 * Todos los cobros de los pagos activos en un rango, ordenados por fecha.
 * Con `includePast` también se estiman los cobros ya realizados antes del próximo cobro.
 */
export function chargesBetween(payments: Payment[], from: ISODate, to: ISODate, includePast = false): Charge[] {
  return payments
    .filter((p) => p.status === 'active')
    .flatMap((payment) => chargeDatesBetween(payment, from, to, includePast).map((date) => ({ payment, date })))
    .sort((a, b) => a.date.localeCompare(b.date) || b.payment.amount - a.payment.amount)
}

export function sumCharges(charges: Charge[]): number {
  return charges.reduce((acc, c) => acc + c.payment.amount, 0)
}
