# SubTrack

Panel personal para controlar suscripciones, pagos mensuales y compras financiadas.

**Stack:** React + Vite + TypeScript · Tailwind CSS v4 + componentes estilo shadcn/ui · Supabase · Vercel · Telegram.

## Desarrollo

```bash
npm install
npm run dev
```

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
  store/         Estado de pagos (localStorage, se sustituirá por Supabase) y tema
  types/         Modelo de datos
```

## Fases

1. ✅ Diseño visual y estructura de la interfaz
2. ✅ Dashboard y CRUD de pagos
3. Integración con Supabase (auth + RLS)
4. Cálculo automático de cobros y financiaciones
5. Bot de Telegram
6. Automatización de notificaciones
7. Adaptación móvil y despliegue en Vercel
