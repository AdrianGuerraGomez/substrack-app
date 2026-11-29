import { Loader2Icon, MailCheckIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Logo } from '@/components/layout/logo'
import { ThemeToggleButton } from '@/components/layout/theme-toggle'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authErrorMessage } from '@/lib/auth-errors'
import { cn } from '@/lib/utils'
import { useAuth } from '@/store/auth-context'

type Mode = 'signin' | 'signup'

export function LoginPage() {
  const { session, signIn, signUp } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [confirmSent, setConfirmSent] = useState(false)

  if (session) return <Navigate to="/" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || password.length < 6) {
      setError('Introduce tu correo y una contraseña de al menos 6 caracteres.')
      return
    }
    setPending(true)
    try {
      if (mode === 'signin') await signIn(email.trim(), password)
      else {
        const { needsConfirmation } = await signUp(email.trim(), password)
        if (needsConfirmation) setConfirmSent(true)
      }
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary-soft/70 to-transparent" />
      <div className="absolute top-4 right-4">
        <ThemeToggleButton />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <Card className="p-6 shadow-xl shadow-black/[0.03] sm:p-8">
          {confirmSent ? (
            <div className="flex flex-col items-center py-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
                <MailCheckIcon className="size-5" />
              </div>
              <h1 className="mt-4 text-lg font-semibold tracking-tight">Revisa tu correo</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Te hemos enviado un enlace a <span className="font-medium text-foreground">{email}</span> para confirmar tu cuenta.
              </p>
              <Button
                variant="ghost"
                className="mt-6"
                onClick={() => {
                  setConfirmSent(false)
                  setMode('signin')
                }}
              >
                Volver a iniciar sesión
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-semibold tracking-tight">{mode === 'signin' ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === 'signin' ? 'Entra para ver tus suscripciones y cobros.' : 'Controla tus suscripciones, pagos y financiaciones.'}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {(['signin', 'signup'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m)
                      setError(null)
                    }}
                    className={cn(
                      'cursor-pointer rounded-lg py-1.5 text-[13px] font-medium transition-all',
                      mode === m ? 'bg-segment text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {m === 'signin' ? 'Iniciar sesión' : 'Registrarse'}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input id="email" type="email" autoComplete="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'signup' ? 'Mínimo 6 caracteres' : '••••••••'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
                <Button type="submit" size="lg" className="w-full" disabled={pending}>
                  {pending && <Loader2Icon className="animate-spin" />}
                  {mode === 'signin' ? 'Entrar' : 'Crear cuenta'}
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
