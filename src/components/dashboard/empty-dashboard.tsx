import { PlusIcon, SparklesIcon, WalletCardsIcon } from 'lucide-react'
import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { usePayments } from '@/store/payments-context'

export function EmptyDashboard() {
  const { openCreate } = usePaymentDialogs()
  const { loadSampleData } = usePayments()
  return (
    <Card className="flex flex-col items-center px-6 py-16 text-center sm:py-24">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
        <WalletCardsIcon className="size-6" />
      </div>
      <h2 className="mt-5 text-lg font-semibold tracking-tight">Todavía no tienes pagos</h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        Añade tus suscripciones, pagos mensuales y financiaciones para ver cuánto tienes comprometido cada mes.
      </p>
      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        <Button onClick={openCreate} size="lg">
          <PlusIcon /> Añadir mi primer pago
        </Button>
        <Button onClick={loadSampleData} size="lg" variant="ghost">
          <SparklesIcon /> Probar con datos de ejemplo
        </Button>
      </div>
    </Card>
  )
}
