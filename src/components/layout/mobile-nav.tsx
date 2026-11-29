import { PlusIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { NAV_ITEMS } from './nav-items'
import { ThemeToggleButton } from './theme-toggle'
import { MobileUserMenu } from './user-menu'

const SHORT_LABELS: Record<string, string> = { '/': 'Inicio', '/pagos': 'Pagos', '/calendario': 'Calendario' }

export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-lg lg:hidden">
      <Logo />
      <div className="flex items-center gap-1">
        <ThemeToggleButton />
        <MobileUserMenu />
      </div>
    </header>
  )
}

export function MobileBottomNav() {
  const { openCreate } = usePaymentDialogs()
  const [first, ...rest] = NAV_ITEMS

  const item = ({ to, icon: Icon }: (typeof NAV_ITEMS)[number]) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        cn('flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors', isActive ? 'text-primary' : 'text-muted-foreground')
      }
    >
      <Icon className="size-5" />
      {SHORT_LABELS[to]}
    </NavLink>
  )

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
      <div className="mx-auto flex max-w-md items-center px-2">
        {item(first)}
        <div className="flex flex-1 justify-center">
          <button
            onClick={openCreate}
            aria-label="Nuevo pago"
            className="-mt-6 flex size-14 cursor-pointer items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/35 ring-4 ring-background transition active:scale-95"
          >
            <PlusIcon className="size-6" />
          </button>
        </div>
        {rest.map(item)}
      </div>
    </nav>
  )
}
