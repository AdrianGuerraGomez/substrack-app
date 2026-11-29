import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { usePayments } from '@/store/payments-context'
import type { Payment } from '@/types/payment'
import { PaymentDetailDialog } from './payment-detail-dialog'
import { PaymentFormDialog } from './payment-form-dialog'
import { usePaymentCommands } from './use-payment-commands'

/** Permite abrir los diálogos de detalle / crear / editar / eliminar desde cualquier pantalla. */
interface PaymentDialogsValue {
  openCreate: () => void
  openEdit: (p: Payment) => void
  openDetail: (p: Payment) => void
  confirmDelete: (p: Payment) => void
}

const Ctx = createContext<PaymentDialogsValue | null>(null)

export function PaymentDialogsProvider({ children }: { children: ReactNode }) {
  const { payments, addPayment, updatePayment } = usePayments()
  const { remove } = usePaymentCommands()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | undefined>()
  const [deleting, setDeleting] = useState<Payment | undefined>()
  const [detailId, setDetailId] = useState<string | null>(null)

  // El detalle lee siempre la versión actual del pago para reflejar cambios al instante.
  const detail = detailId ? payments.find((p) => p.id === detailId) : undefined

  const openCreate = useCallback(() => {
    setDetailId(null)
    setEditing(undefined)
    setFormOpen(true)
  }, [])
  const openEdit = useCallback((p: Payment) => {
    setDetailId(null)
    setEditing(p)
    setFormOpen(true)
  }, [])
  const openDetail = useCallback((p: Payment) => setDetailId(p.id), [])
  const confirmDelete = useCallback((p: Payment) => setDeleting(p), [])

  const value = useMemo(() => ({ openCreate, openEdit, openDetail, confirmDelete }), [openCreate, openEdit, openDetail, confirmDelete])

  return (
    <Ctx.Provider value={value}>
      {children}
      <PaymentDetailDialog payment={detail} onOpenChange={(o) => !o && setDetailId(null)} />
      <PaymentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        payment={editing}
        onSubmit={(input) => {
          if (editing) {
            // Si no cambia la fecha, se conserva el día de cobro original (p. ej. 31 recortado a 28).
            const billingDay =
              input.nextChargeDate === editing.nextChargeDate && input.frequency === editing.frequency ? editing.billingDay : input.billingDay
            updatePayment(editing.id, { ...input, billingDay })
            toast.success('Pago actualizado')
          } else {
            addPayment(input)
            toast.success(`${input.name} añadido`)
          }
          setFormOpen(false)
        }}
      />
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(undefined)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>¿Eliminar {deleting?.name}?</DialogTitle>
            <DialogDescription>Se borrará el pago y dejará de aparecer en el dashboard y el calendario.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button variant="ghost" onClick={() => setDeleting(undefined)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  if (deleting.id === detailId) setDetailId(null)
                  remove(deleting)
                }
                setDeleting(undefined)
              }}
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  )
}

export function usePaymentDialogs() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('usePaymentDialogs debe usarse dentro de PaymentDialogsProvider')
  return ctx
}
