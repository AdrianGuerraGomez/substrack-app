import { PlusIcon, SendIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { NAV_ITEMS } from './nav-items'
import { ThemeSwitcher } from './theme-toggle'
import { SidebarUser } from './user-menu'

export function Sidebar() {
  const { openCreate } = usePaymentDialogs()
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar px-4 py-6 lg:flex">
      <div className="px-2">
        <Logo />
      </div>

      <Button onClick={openCreate} size="lg" className="mt-8 w-full">
        <PlusIcon /> Nuevo pago
      </Button>

      <nav className="mt-8 flex flex-col gap-1">
        <p className="px-3 pb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">Menú</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
              )
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="rounded-2xl border bg-card p-4">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary-soft-foreground">
            <SendIcon className="size-4" />
          </div>
          <p className="mt-3 text-sm font-medium">Avisos por Telegram</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Recibe un aviso antes de cada cobro. Disponible próximamente.</p>
        </div>
        <ThemeSwitcher />
        <SidebarUser />
      </div>
    </aside>
  )
}
