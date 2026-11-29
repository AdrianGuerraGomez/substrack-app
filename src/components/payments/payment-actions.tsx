import { CheckIcon, CopyIcon, EyeIcon, MoreHorizontalIcon, PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { todayISO } from '@/lib/dates'
import { isOverdue } from '@/lib/schedule'
import type { Payment } from '@/types/payment'
import { usePaymentDialogs } from './payment-dialogs-context'
import { usePaymentCommands } from './use-payment-commands'

export function PaymentActions({ payment }: { payment: Payment }) {
  const { openEdit, openDetail, confirmDelete } = usePaymentDialogs()
  const { markPaid, settle, pause, duplicate } = usePaymentCommands()
  const active = payment.status === 'active'
  const overdue = isOverdue(payment, todayISO())

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${payment.name}`}>
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {active && (
          <DropdownMenuItem onSelect={() => (overdue ? settle(payment) : markPaid(payment))}>
            <CheckIcon /> {overdue ? 'Confirmar cobros vencidos' : 'Marcar como pagado'}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => openDetail(payment)}>
          <EyeIcon /> Ver detalle
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openEdit(payment)}>
          <PencilIcon /> Editar
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openEdit(duplicate(payment))}>
          <CopyIcon /> Duplicar
        </DropdownMenuItem>
        {payment.status !== 'finished' && (
          <DropdownMenuItem onSelect={() => pause(payment)}>
            {active ? <PauseIcon /> : <PlayIcon />} {active ? 'Pausar' : 'Reanudar'}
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
