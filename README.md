# SubTrack

Panel personal para controlar suscripciones, pagos mensuales y compras financiadas.

**Stack:** React + Vite + TypeScript · Tailwind CSS v4 + componentes estilo shadcn/ui · Supabase · Vercel · Telegram.

## Desarrollo

```bash
cp .env.example .env.local   # y rellena las claves de Supabase
npm install
npm run dev
```

## Base de datos

El esquema está en `supabase/migrations/`. Tablas (todas con RLS: cada usuario solo accede a lo suyo):

| Tabla | Contenido |
| --- | --- |
| `payments` | Suscripciones, pagos mensuales y financiaciones |
| `user_preferences` | Zona horaria, moneda y ajustes de avisos (se crea al registrarse) |
| `telegram_settings` | Vinculación con el bot (`chat_id` solo lo escribe el servidor) |
| `notification_log` | Historial de avisos; la restricción única evita duplicados |

## Estructura

```
src/
  components/
    ui/          Primitivas reutilizables (Button, Card, Dialog, Select…)
    layout/      Barra lateral, navegación móvil, selector de tema
    payments/    Formulario, acciones, avatares e insignias de pagos
    dashboard/   Tarjetas y resúmenes del dashboard
  pages/         Dashboard, Todos los pagos, Calendario
  lib/
    dates.ts     Fechas en zona Europe/Madrid
    schedule.ts  Cálculo de próximos cobros, cuotas y equivalente mensual
    format.ts    Moneda y etiquetas
    supabase/    Cliente, tipos y acceso a datos
  store/         Sesión, pagos (Supabase) y tema
  types/         Modelo de datos
```

## Fases

1. ✅ Diseño visual y estructura de la interfaz
2. ✅ Dashboard y CRUD de pagos
3. ✅ Integración con Supabase (auth + RLS)
4. Cálculo automático de cobros y financiaciones
5. Bot de Telegram
6. Automatización de notificaciones
7. Adaptación móvil y despliegue en Vercel
