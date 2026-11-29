import { SparklesIcon } from 'lucide-react'
import { toast } from 'sonner'
import { usePayments } from '@/store/payments-context'

export function SampleDataBanner() {
  const { hasSampleData, removeSampleData } = usePayments()
  if (!hasSampleData) return null
  return (
    <div className="mb-6 flex items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3 text-sm text-primary-soft-foreground">
      <SparklesIcon className="size-4 shrink-0" />
      <p className="flex-1">Estás viendo datos de ejemplo.</p>
      <button
        onClick={() => {
          removeSampleData()
          toast('Datos de ejemplo eliminados')
        }}
        className="cursor-pointer font-medium whitespace-nowrap underline-offset-4 hover:underline"
      >
        Borrarlos
      </button>
    </div>
  )
}
