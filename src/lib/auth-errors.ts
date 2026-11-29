/** Traduce los errores habituales de Supabase Auth. */
export function authErrorMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  const code = (e as { code?: string })?.code
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) return 'Correo o contraseña incorrectos.'
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(msg)) return 'Confirma tu correo antes de entrar. Revisa tu bandeja de entrada.'
  if (code === 'user_already_exists' || /already registered/i.test(msg)) return 'Ya existe una cuenta con este correo.'
  if (code === 'weak_password' || /password should be/i.test(msg)) return 'La contraseña debe tener al menos 6 caracteres.'
  if (code === 'over_email_send_rate_limit' || /rate limit/i.test(msg)) return 'Demasiados intentos. Espera unos minutos.'
  if (/fetch/i.test(msg)) return 'No hay conexión con el servidor.'
  return msg
}
