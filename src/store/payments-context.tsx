import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { createMockPayments, isSamplePayment } from '@/data/mock'
import { todayISO } from '@/lib/dates'
import { rollForward } from '@/lib/schedule'
import { paymentsApi } from '@/lib/supabase/payments-api'
import type { Payment, PaymentInput } from '@/types/payment'
import { useAuth } from './auth-context'

/**
 * Pagos del usuario guardados en Supabase.
 * Las escrituras son optimistas: la interfaz se actualiza al momento y,
 * si Supabase falla, se recarga el estado real y se avisa.
 */
interface PaymentsContextValue {
  payments: Payment[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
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

const PaymentsContext = createContext<PaymentsContextValue | null>(null)

export function PaymentsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const paymentsRef = useRef(payments)
  paymentsRef.current = payments

  const reload = useCallback(async () => {
    try {
      setPayments(await paymentsApi.list())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los pagos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setPayments([])
    if (!user) return
    setLoading(true)
    void reload()
  }, [user, reload])

  /** Ejecuta una escritura en segundo plano; si falla, avisa y resincroniza. */
  const persist = useCallback(
    (op: () => Promise<void>) => {
      op().catch((e: unknown) => {
        console.error(e)
        toast.error('No se pudo guardar el cambio', { description: e instanceof Error ? e.message : undefined })
        void reload()
      })
    },
    [reload],
  )

  const addPayment = useCallback(
    (input: PaymentInput) => {
      const payment: Payment = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
      setPayments((prev) => [...prev, payment])
      persist(() => paymentsApi.upsert(payment))
      return payment
    },
    [persist],
  )

  const replacePayment = useCallback(
    (payment: Payment) => {
      setPayments((prev) => (prev.some((p) => p.id === payment.id) ? prev.map((p) => (p.id === payment.id ? payment : p)) : [...prev, payment]))
      persist(() => paymentsApi.upsert(payment))
    },
    [persist],
  )

  const updatePayment = useCallback(
    (id: string, input: PaymentInput) => {
      const current = paymentsRef.current.find((p) => p.id === id)
      if (current) replacePayment({ ...current, ...input })
    },
    [replacePayment],
  )

  const removePayment = useCallback(
    (id: string) => {
      setPayments((prev) => prev.filter((p) => p.id !== id))
      persist(() => paymentsApi.remove(id))
    },
    [persist],
  )

  const togglePause = useCallback(
    (id: string) => {
      const p = paymentsRef.current.find((x) => x.id === id)
      if (!p || p.status === 'finished') return
      // Al reanudar, los cobros que caían durante la pausa no se produjeron.
      replacePayment(p.status === 'active' ? { ...p, status: 'paused' } : { ...rollForward(p, todayISO()), status: 'active' })
    },
    [replacePayment],
  )

  const loadSampleData = useCallback(() => {
    const samples = createMockPayments()
    setPayments((prev) => [...prev.filter((p) => !isSamplePayment(p)), ...samples])
    persist(async () => {
      await paymentsApi.removeSamples()
      await paymentsApi.upsert(samples)
    })
  }, [persist])

  const removeSampleData = useCallback(() => {
    setPayments((prev) => prev.filter((p) => !isSamplePayment(p)))
    persist(() => paymentsApi.removeSamples())
  }, [persist])

  const hasSampleData = payments.some(isSamplePayment)

  const value = useMemo(
    () => ({
      payments,
      loading,
      error,
      reload,
      hasSampleData,
      addPayment,
      updatePayment,
      replacePayment,
      removePayment,
      togglePause,
      loadSampleData,
      removeSampleData,
    }),
    [payments, loading, error, reload, hasSampleData, addPayment, updatePayment, replacePayment, removePayment, togglePause, loadSampleData, removeSampleData],
  )

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>
}

export function usePayments() {
  const ctx = useContext(PaymentsContext)
  if (!ctx) throw new Error('usePayments debe usarse dentro de PaymentsProvider')
  return ctx
}
