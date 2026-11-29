import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppLayout } from '@/components/layout/app-layout'
import { RequireAuth } from '@/components/layout/require-auth'
import { PaymentDialogsProvider } from '@/components/payments/payment-dialogs-context'
import { CalendarPage } from '@/pages/calendar'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { PaymentsPage } from '@/pages/payments'
import { AuthProvider } from '@/store/auth-context'
import { PaymentsProvider } from '@/store/payments-context'
import { ThemeProvider, useTheme } from '@/store/theme-context'

function ThemedToaster() {
  const { resolved } = useTheme()
  return <Toaster theme={resolved} position="top-center" toastOptions={{ className: '!rounded-xl' }} />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PaymentsProvider>
          <BrowserRouter>
            <PaymentDialogsProvider>
              <Routes>
                <Route path="login" element={<LoginPage />} />
                <Route
                  element={
                    <RequireAuth>
                      <AppLayout />
                    </RequireAuth>
                  }
                >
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
      </AuthProvider>
    </ThemeProvider>
  )
}
