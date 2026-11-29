import { addDays } from 'date-fns'
import { parseISODate, toISODate, todayISO } from '@/lib/dates'
import type { Payment } from '@/types/payment'

const SAMPLE_PREFIX = 'sample-'

export function isSamplePayment(p: Payment): boolean {
  return p.id.startsWith(SAMPLE_PREFIX)
}

/** Datos de ejemplo relativos a hoy, para probar la aplicación sin introducir pagos reales. */
export function createMockPayments(): Payment[] {
  const today = parseISODate(todayISO())
  const inDays = (n: number) => toISODate(addDays(today, n))
  const createdAt = toISODate(addDays(today, -365)) + 'T00:00:00.000Z'

  const base: Omit<Payment, 'id' | 'createdAt'>[] = [
    { name: 'Netflix', amount: 13.99, type: 'subscription', frequency: 'monthly', nextChargeDate: inDays(2), status: 'active' },
    { name: 'Spotify', amount: 10.99, type: 'subscription', frequency: 'monthly', nextChargeDate: inDays(5), status: 'active' },
    { name: 'iCloud+', amount: 2.99, type: 'subscription', frequency: 'monthly', nextChargeDate: inDays(5), status: 'active' },
    { name: 'Agua y luz', amount: 68.4, type: 'monthly', frequency: 'monthly', nextChargeDate: inDays(-3), status: 'active' },
    { name: 'Gimnasio', amount: 39.9, type: 'monthly', frequency: 'monthly', nextChargeDate: inDays(8), status: 'active', notes: 'Domiciliado en la cuenta principal' },
    { name: 'Fibra y móvil', amount: 45, type: 'monthly', frequency: 'monthly', nextChargeDate: inDays(12), status: 'active' },
    { name: 'iPhone 16', amount: 41.58, type: 'financing', frequency: 'monthly', nextChargeDate: inDays(15), status: 'active', totalInstallments: 24, remainingInstallments: 9 },
    { name: 'Sofá', amount: 89, type: 'financing', frequency: 'monthly', nextChargeDate: inDays(19), status: 'active', totalInstallments: 12, remainingInstallments: 2 },
    { name: 'Amazon Prime', amount: 49.9, type: 'subscription', frequency: 'yearly', nextChargeDate: inDays(23), status: 'active' },
    { name: 'Seguro del coche', amount: 412.6, type: 'monthly', frequency: 'yearly', nextChargeDate: inDays(64), status: 'active' },
    { name: 'Adobe Creative Cloud', amount: 26.43, type: 'subscription', frequency: 'monthly', nextChargeDate: inDays(10), status: 'paused' },
    { name: 'Portátil', amount: 75, type: 'financing', frequency: 'monthly', nextChargeDate: inDays(-30), status: 'finished', totalInstallments: 12, remainingInstallments: 0 },
  ]

  return base.map((p, i) => ({ ...p, id: `${SAMPLE_PREFIX}${i + 1}`, createdAt }))
}
