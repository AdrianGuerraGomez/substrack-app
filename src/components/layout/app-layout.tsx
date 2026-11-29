import { Outlet } from 'react-router-dom'
import { MobileBottomNav, MobileTopBar } from './mobile-nav'
import { Sidebar } from './sidebar'

export function AppLayout() {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-32 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}
