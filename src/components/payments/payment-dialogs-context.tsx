import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { usePayments } from '@/store/payments-context'
import type { Payment } from '@/types/payment'
import { PaymentFormDialog } from './payment-form-dialog'

/** Permite abrir los diálogos de crear / editar / eliminar desde cualquier pantalla. */
interface PaymentDialogsValue {
  openCreate: () => void
  openEdit: (p: Payment) => void
  confirmDelete: (p: Payment) => void
}

const Ctx = createContext<PaymentDialogsValue | null>(null)

export function PaymentDialogsProvider({ children }: { children: ReactNode }) {
  const { addPayment, updatePayment, removePayment } = usePayments()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | undefined>()
  const [deleting, setDeleting] = useState<Payment | undefined>()

  const openCreate = useCallback(() => {
    setEditing(undefined)
    setFormOpen(true)
  }, [])
  const openEdit = useCallback((p: Payment) => {
    setEditing(p)
    setFormOpen(true)
  }, [])
  const confirmDelete = useCallback((p: Payment) => setDeleting(p), [])

  const value = useMemo(() => ({ openCreate, openEdit, confirmDelete }), [openCreate, openEdit, confirmDelete])

  return (
    <Ctx.Provider value={value}>
      {children}
      <PaymentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        payment={editing}
        onSubmit={(input) => {
          if (editing) {
            updatePayment(editing.id, input)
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
            <DialogDescription>Se borrará el pago y dejará de aparecer en el calendario. Esta acción no se puede deshacer.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button variant="ghost" onClick={() => setDeleting(undefined)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  removePayment(deleting.id)
                  toast.success(`${deleting.name} eliminado`)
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
