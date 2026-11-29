import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppLayout } from '@/components/layout/app-layout'
import { PaymentDialogsProvider } from '@/components/payments/payment-dialogs-context'
import { CalendarPage } from '@/pages/calendar'
import { DashboardPage } from '@/pages/dashboard'
import { PaymentsPage } from '@/pages/payments'
import { PaymentsProvider } from '@/store/payments-context'
import { ThemeProvider, useTheme } from '@/store/theme-context'

function ThemedToaster() {
  const { resolved } = useTheme()
  return <Toaster theme={resolved} position="top-center" toastOptions={{ className: '!rounded-xl' }} />
}

export default function App() {
  return (
    <ThemeProvider>
      <PaymentsProvider>
        <BrowserRouter>
          <PaymentDialogsProvider>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="pagos" element={<PaymentsPage />} />
                <Route path="calendario" element={<CalendarPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </PaymentDialogsProvider>
        </BrowserRouter>
        <ThemedToaster />
      </PaymentsProvider>
    </ThemeProvider>
  )
}
