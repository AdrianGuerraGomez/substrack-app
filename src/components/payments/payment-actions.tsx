import { MoreHorizontalIcon, PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { usePayments } from '@/store/payments-context'
import type { Payment } from '@/types/payment'
import { usePaymentDialogs } from './payment-dialogs-context'

export function PaymentActions({ payment }: { payment: Payment }) {
  const { togglePause } = usePayments()
  const { openEdit, confirmDelete } = usePaymentDialogs()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${payment.name}`}>
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => openEdit(payment)}>
          <PencilIcon /> Editar
        </DropdownMenuItem>
        {payment.status !== 'finished' && (
          <DropdownMenuItem
            onSelect={() => {
              togglePause(payment.id)
              toast(payment.status === 'active' ? `${payment.name} pausado` : `${payment.name} reanudado`)
            }}
          >
            {payment.status === 'active' ? (
              <>
                <PauseIcon /> Pausar
              </>
            ) : (
              <>
                <PlayIcon /> Reanudar
              </>
            )}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => confirmDelete(payment)}>
          <Trash2Icon /> Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
