# pekao-agent

Agente autónomo de **Punto Play Pausa** construido con [Eve](https://github.com/vercel/eve).

## ¿Qué hace?

- 📦 **Alerta de Inventario**: Revisa a las 6 AM y 6 PM los items de `inventory_items` en o bajo su `min_stock` y notifica.
- 📊 **Reporte Diario**: Cada mañana a las 8:00 AM genera y entrega un resumen de ventas del día anterior por sucursal.

## Setup rápido

Requiere Node 24+.

```bash
cd pekao-agent
npm install
cp .env.example .env   # Rellena las variables
npm run dev            # Terminal UI de Eve (no dispara los cron)
npm test               # Requiere Bun
npm run build && npm start   # Ejecuta los schedules
```

## Variables de entorno requeridas

| Variable | Descripción |
|---|---|
| `SUPABASE_URL` | URL del proyecto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (acceso total, solo backend) |
| `NOTIFY_WEBHOOK_URL` | URL de webhook (Discord, Slack, o Make.com → WhatsApp) |
| `OPENAI_API_KEY` | Clave de API de OpenAI (para el modelo del agente) |

## Estructura

```
agent/
├── agent.ts              # Configuración del modelo
├── instructions.md       # Identidad y comportamiento del agente
├── lib/                  # Fechas Bogotá, paginación, Supabase, webhook
├── tools/
│   ├── get-low-stock.ts  # Consulta productos bajo mínimo
│   ├── get-daily-sales.ts# Ventas del día anterior
│   └── send-alert.ts     # Envía notificación vía webhook
└── schedules/
    ├── daily-report.ts      # 8 AM Bogotá
    └── inventory-monitor.ts # 6 AM y 6 PM Bogotá
```
