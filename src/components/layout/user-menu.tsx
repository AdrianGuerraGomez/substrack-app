import { LogOutIcon } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuth } from '@/store/auth-context'

function initial(email?: string | null) {
  return (email?.[0] ?? '?').toUpperCase()
}

/** Fila de usuario al pie de la barra lateral. */
export function SidebarUser() {
  const { user, signOut } = useAuth()
  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-foreground">
        {initial(user?.email)}
      </div>
      <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={user?.email ?? ''}>
        {user?.email}
      </p>
      <button
        onClick={() => void signOut()}
        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
      >
        <LogOutIcon className="size-4" />
      </button>
    </div>
  )
}

/** Avatar con menú para la barra superior móvil. */
export function MobileUserMenu() {
  const { user, signOut } = useAuth()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-foreground"
          aria-label="Menú de usuario"
        >
          {initial(user?.email)}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-56 truncate">{user?.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOutIcon /> Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
