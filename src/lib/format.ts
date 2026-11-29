import type { CustomUnit, Frequency, Payment, PaymentStatus, PaymentType } from '@/types/payment'

const currency = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(value: number): string {
  return currency.format(value)
}

export const TYPE_LABELS: Record<PaymentType, string> = {
  subscription: 'Suscripción',
  monthly: 'Pago mensual',
  financing: 'Financiación',
}

export const TYPE_LABELS_PLURAL: Record<PaymentType, string> = {
  subscription: 'Suscripciones',
  monthly: 'Pagos mensuales',
  financing: 'Financiaciones',
}

export const STATUS_LABELS: Record<PaymentStatus, string> = {
  active: 'Activo',
  paused: 'Pausado',
  finished: 'Finalizado',
}

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  monthly: 'Mensual',
  yearly: 'Anual',
  custom: 'Personalizada',
}

const UNIT_LABELS: Record<CustomUnit, [string, string]> = {
  day: ['día', 'días'],
  week: ['semana', 'semanas'],
  month: ['mes', 'meses'],
}

export function frequencyText(p: Pick<Payment, 'frequency' | 'customEvery' | 'customUnit'>): string {
  if (p.frequency !== 'custom') return FREQUENCY_LABELS[p.frequency]
  const every = p.customEvery ?? 1
  const [one, many] = UNIT_LABELS[p.customUnit ?? 'month']
  return every === 1 ? `Cada ${one}` : `Cada ${every} ${many}`
}
