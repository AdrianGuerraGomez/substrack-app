import { useCallback } from 'react'
import { toast } from 'sonner'
import { todayISO } from '@/lib/dates'
import { advancePayment, settlePayment } from '@/lib/schedule'
import { usePayments } from '@/store/payments-context'
import type { Payment } from '@/types/payment'

/** Acciones sobre un pago con su notificación y opción de deshacer. */
export function usePaymentCommands() {
  const { replacePayment, togglePause, addPayment, removePayment } = usePayments()

  const undoable = useCallback(
    (message: string, previous: Payment, description?: string) =>
      toast.success(message, { description, action: { label: 'Deshacer', onClick: () => replacePayment(previous) } }),
    [replacePayment],
  )

  const markPaid = useCallback(
    (p: Payment) => {
      const next = advancePayment(p)
      replacePayment(next)
      const description =
        next.status === 'finished'
          ? p.type === 'financing'
            ? '¡Financiación completada!'
            : 'No quedan más cobros.'
          : p.type === 'financing'
            ? `Quedan ${next.remainingInstallments} cuotas`
            : undefined
      undoable(`Cobro de ${p.name} registrado`, p, description)
    },
    [replacePayment, undoable],
  )

  const settle = useCallback(
    (p: Payment) => {
      const { payment, count } = settlePayment(p, todayISO())
      if (!count) return
      replacePayment(payment)
      undoable(count === 1 ? `Cobro de ${p.name} confirmado` : `${count} cobros de ${p.name} confirmados`, p)
    },
    [replacePayment, undoable],
  )

  const pause = useCallback(
    (p: Payment) => {
      togglePause(p.id)
      toast(p.status === 'active' ? `${p.name} pausado` : `${p.name} reanudado`, {
        action: { label: 'Deshacer', onClick: () => replacePayment(p) },
      })
    },
    [togglePause, replacePayment],
  )

  const duplicate = useCallback(
    (p: Payment): Payment => {
      const { id: _id, createdAt: _createdAt, ...rest } = p
      const copy = addPayment({ ...rest, name: `${p.name} (copia)` })
      toast.success(`${p.name} duplicado`)
      return copy
    },
    [addPayment],
  )

  const remove = useCallback(
    (p: Payment) => {
      removePayment(p.id)
      undoable(`${p.name} eliminado`, p)
    },
    [removePayment, undoable],
  )

  return { markPaid, settle, pause, duplicate, remove }
}
