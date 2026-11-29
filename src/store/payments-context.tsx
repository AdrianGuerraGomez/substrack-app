import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createMockPayments } from '@/data/mock'
import type { Payment, PaymentInput } from '@/types/payment'

/**
 * Almacén de pagos en memoria + localStorage.
 * En la fase 3 se sustituye la persistencia por Supabase manteniendo esta misma API.
 */
interface PaymentsContextValue {
  payments: Payment[]
  addPayment: (input: PaymentInput) => Payment
  updatePayment: (id: string, input: PaymentInput) => void
  removePayment: (id: string) => void
  togglePause: (id: string) => void
  getPayment: (id: string) => Payment | undefined
}

const STORAGE_KEY = 'subtrack-payments-v1'
const PaymentsContext = createContext<PaymentsContextValue | null>(null)

function loadInitial(): Payment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Payment[]
  } catch {
    /* almacenamiento no disponible */
  }
  return createMockPayments()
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

  const removePayment = useCallback((id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const togglePause = useCallback((id: string) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id || p.status === 'finished') return p
        return { ...p, status: p.status === 'active' ? 'paused' : 'active' }
      }),
    )
  }, [])

  const getPayment = useCallback((id: string) => payments.find((p) => p.id === id), [payments])

  const value = useMemo(
    () => ({ payments, addPayment, updatePayment, removePayment, togglePause, getPayment }),
    [payments, addPayment, updatePayment, removePayment, togglePause, getPayment],
  )

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>
}

export function usePayments() {
  const ctx = useContext(PaymentsContext)
  if (!ctx) throw new Error('usePayments debe usarse dentro de PaymentsProvider')
  return ctx
}
