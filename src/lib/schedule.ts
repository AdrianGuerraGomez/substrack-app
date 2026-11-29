import { addDays, addMonths, addWeeks, getDaysInMonth } from 'date-fns'
import type { Charge, ISODate, Payment } from '@/types/payment'
import { parseISODate, toISODate } from './dates'

const MAX_ITERATIONS = 5000

/** Suma meses conservando el día de cobro, recortado al último día si el mes es más corto. */
function addMonthsKeepingDay(anchor: Date, months: number, day: number): Date {
  const d = addMonths(new Date(anchor.getFullYear(), anchor.getMonth(), 1), months)
  d.setDate(Math.min(day, getDaysInMonth(d)))
  return d
}

/**
 * Fecha del cobro n-ésimo a partir del ancla (`nextChargeDate`). Admite n negativo.
 * Los cobros mensuales y anuales respetan `billingDay`, de modo que
 * un pago del día 31 vuelve al 31 tras pasar por febrero.
 */
function nthCharge(p: Payment, anchor: Date, n: number): Date {
  const day = p.billingDay ?? anchor.getDate()
  switch (p.frequency) {
    case 'monthly':
      return addMonthsKeepingDay(anchor, n, day)
    case 'yearly':
      return addMonthsKeepingDay(anchor, n * 12, day)
    case 'custom': {
      const every = Math.max(1, p.customEvery ?? 1)
      if (p.customUnit === 'day') return addDays(anchor, n * every)
      if (p.customUnit === 'week') return addWeeks(anchor, n * every)
      return addMonthsKeepingDay(anchor, n * every, day)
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

/** Próximos `count` cobros desde `from` (inclusive). */
export function upcomingChargeDates(p: Payment, from: ISODate, count: number): ISODate[] {
  const anchor = parseISODate(p.nextChargeDate)
  const start = parseISODate(from)
  const limit = p.endDate ? parseISODate(p.endDate) : null
  const max = maxCharges(p)
  const result: ISODate[] = []
  for (let n = 0; n < max && n < MAX_ITERATIONS && result.length < count; n++) {
    const d = nthCharge(p, anchor, n)
    if (limit && d > limit) break
    if (d >= start) result.push(toISODate(d))
  }
  return result
}

/** El cobro de `nextChargeDate` está vencido y sin confirmar. */
export function isOverdue(p: Payment, today: ISODate): boolean {
  return p.status === 'active' && p.nextChargeDate < today
}

/** Número de cobros vencidos sin confirmar (desde `nextChargeDate` hasta ayer). */
export function overdueCount(p: Payment, today: ISODate): number {
  if (!isOverdue(p, today)) return 0
  return chargeDatesBetween(p, p.nextChargeDate, toISODate(addDays(parseISODate(today), -1))).length
}

/**
 * Registra el cobro actual como pagado: avanza al siguiente cobro y,
 * en financiaciones, descuenta una cuota. Finaliza el pago si no quedan cobros.
 */
export function advancePayment(p: Payment): Payment {
  const anchor = parseISODate(p.nextChargeDate)
  const updated: Payment = {
    ...p,
    billingDay: p.billingDay ?? anchor.getDate(),
    nextChargeDate: toISODate(nthCharge(p, anchor, 1)),
  }
  if (p.type === 'financing' && p.remainingInstallments != null) {
    updated.remainingInstallments = Math.max(0, p.remainingInstallments - 1)
    if (updated.remainingInstallments === 0) updated.status = 'finished'
  }
  if (p.endDate && updated.nextChargeDate > p.endDate) updated.status = 'finished'
  return updated
}

/** Confirma todos los cobros vencidos hasta hoy. Devuelve el pago actualizado y cuántos se confirmaron. */
export function settlePayment(p: Payment, today: ISODate): { payment: Payment; count: number } {
  let current = p
  let count = 0
  while (isOverdue(current, today) && count < MAX_ITERATIONS) {
    current = advancePayment(current)
    count++
  }
  return { payment: current, count }
}

/**
 * Mueve `nextChargeDate` al primer cobro igual o posterior a hoy sin descontar cuotas.
 * Se usa al reanudar un pago pausado: durante la pausa no hubo cobros.
 */
export function rollForward(p: Payment, today: ISODate): Payment {
  if (p.nextChargeDate >= today) return p
  const anchor = parseISODate(p.nextChargeDate)
  const start = parseISODate(today)
  for (let n = 1; n < MAX_ITERATIONS; n++) {
    const d = nthCharge(p, anchor, n)
    if (d >= start) return { ...p, billingDay: p.billingDay ?? anchor.getDate(), nextChargeDate: toISODate(d) }
  }
  return p
}

/** Importes de una financiación. */
export function financingSummary(p: Payment) {
  const total = p.totalInstallments ?? 0
  const remaining = p.remainingInstallments ?? 0
  const paid = Math.max(0, total - remaining)
  return {
    total,
    remaining,
    paid,
    totalAmount: total * p.amount,
    paidAmount: paid * p.amount,
    remainingAmount: remaining * p.amount,
    progress: total ? paid / total : 0,
  }
}
