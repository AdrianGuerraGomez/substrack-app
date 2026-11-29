import type { Payment } from '@/types/payment'
import { supabase } from './client'
import type { PaymentRow } from './database.types'

type PaymentWrite = Omit<PaymentRow, 'user_id' | 'updated_at'>

export function rowToPayment(r: PaymentRow): Payment {
  return {
    id: r.id,
    name: r.name,
    amount: Number(r.amount),
    type: r.type,
    nextChargeDate: r.next_charge_date,
    frequency: r.frequency,
    customEvery: r.custom_every ?? undefined,
    customUnit: r.custom_unit ?? undefined,
    billingDay: r.billing_day ?? undefined,
    endDate: r.end_date ?? undefined,
    totalInstallments: r.total_installments ?? undefined,
    remainingInstallments: r.remaining_installments ?? undefined,
    status: r.status,
    notes: r.notes ?? undefined,
    isSample: r.is_sample,
    createdAt: r.created_at,
  }
}

function paymentToRow(p: Payment): PaymentWrite {
  return {
    id: p.id,
    name: p.name,
    amount: p.amount,
    type: p.type,
    next_charge_date: p.nextChargeDate,
    frequency: p.frequency,
    custom_every: p.customEvery ?? null,
    custom_unit: p.customUnit ?? null,
    billing_day: p.billingDay ?? null,
    end_date: p.endDate ?? null,
    total_installments: p.totalInstallments ?? null,
    remaining_installments: p.remainingInstallments ?? null,
    status: p.status,
    notes: p.notes ?? null,
    is_sample: p.isSample ?? false,
    created_at: p.createdAt,
  }
}

/** Acceso a la tabla `payments`. RLS garantiza que cada usuario solo ve y modifica lo suyo. */
export const paymentsApi = {
  async list(): Promise<Payment[]> {
    const { data, error } = await supabase.from('payments').select('*').order('created_at')
    if (error) throw error
    return data.map(rowToPayment)
  },

  /** Inserta o sustituye uno o varios pagos completos. */
  async upsert(payments: Payment | Payment[]): Promise<void> {
    const rows = (Array.isArray(payments) ? payments : [payments]).map(paymentToRow)
    const { error } = await supabase.from('payments').upsert(rows)
    if (error) throw error
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('payments').delete().eq('id', id)
    if (error) throw error
  },

  async removeSamples(): Promise<void> {
    const { error } = await supabase.from('payments').delete().eq('is_sample', true)
    if (error) throw error
  },
}
