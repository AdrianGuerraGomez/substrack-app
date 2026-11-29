import { AlertTriangleIcon, Loader2Icon } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { usePayments } from '@/store/payments-context'
import { MobileBottomNav, MobileTopBar } from './mobile-nav'
import { Sidebar } from './sidebar'

function PaymentsGate() {
  const { loading, error, reload } = usePayments()
  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2Icon className="size-6 animate-spin text-primary" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <AlertTriangleIcon className="size-7 text-warning" />
        <p className="mt-3 text-sm font-medium">No se pudieron cargar tus pagos</p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">{error}</p>
        <Button variant="outline" className="mt-5" onClick={() => void reload()}>
          Reintentar
        </Button>
      </div>
    )
  }
  return <Outlet />
}

export function AppLayout() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
          <PaymentsGate />
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}
