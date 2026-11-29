import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createMockPayments, isSamplePayment } from '@/data/mock'
import { todayISO } from '@/lib/dates'
import { rollForward } from '@/lib/schedule'
import type { Payment, PaymentInput } from '@/types/payment'

/**
 * Almacén de pagos en memoria + localStorage.
 * En la fase 3 se sustituye la persistencia por Supabase manteniendo esta misma API.
 */
interface PaymentsContextValue {
  payments: Payment[]
  /** Hay datos de ejemplo cargados. */
  hasSampleData: boolean
  addPayment: (input: PaymentInput) => Payment
  updatePayment: (id: string, input: PaymentInput) => void
  /** Sustituye un pago completo (marcar pagado, deshacer…). Si no existe, lo vuelve a insertar. */
  replacePayment: (payment: Payment) => void
  removePayment: (id: string) => void
  togglePause: (id: string) => void
  loadSampleData: () => void
  removeSampleData: () => void
}

const STORAGE_KEY = 'subtrack-payments-v2'
const PaymentsContext = createContext<PaymentsContextValue | null>(null)

function loadInitial(): Payment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as Payment[]
    }
  } catch {
    /* almacenamiento no disponible o datos corruptos */
  }
  return []
}

export function PaymentsProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>(loadInitial)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payments))
    } catch {
      /* almacenamiento no disponible */
    }
  }, [payments])

  const addPayment = useCallback((input: PaymentInput) => {
    const payment: Payment = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    setPayments((prev) => [...prev, payment])
    return payment
  }, [])

  const updatePayment = useCallback((id: string, input: PaymentInput) => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...input } : p)))
  }, [])

  const replacePayment = useCallback((payment: Payment) => {
    setPayments((prev) => (prev.some((p) => p.id === payment.id) ? prev.map((p) => (p.id === payment.id ? payment : p)) : [...prev, payment]))
  }, [])

  const removePayment = useCallback((id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const togglePause = useCallback((id: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id || p.status === 'finished') return p
        if (p.status === 'active') return { ...p, status: 'paused' }
        // Al reanudar, los cobros que caían durante la pausa no se produjeron.
        return { ...rollForward(p, todayISO()), status: 'active' }
      }),
    )
  }, [])

  const loadSampleData = useCallback(() => {
    setPayments((prev) => [...prev.filter((p) => !isSamplePayment(p)), ...createMockPayments()])
  }, [])

  const removeSampleData = useCallback(() => {
    setPayments((prev) => prev.filter((p) => !isSamplePayment(p)))
  }, [])

  const hasSampleData = payments.some(isSamplePayment)

  const value = useMemo(
    () => ({ payments, hasSampleData, addPayment, updatePayment, replacePayment, removePayment, togglePause, loadSampleData, removeSampleData }),
    [payments, hasSampleData, addPayment, updatePayment, replacePayment, removePayment, togglePause, loadSampleData, removeSampleData],
  )

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>
}

export function usePayments() {
  const ctx = useContext(PaymentsContext)
  if (!ctx) throw new Error('usePayments debe usarse dentro de PaymentsProvider')
  return ctx
}
