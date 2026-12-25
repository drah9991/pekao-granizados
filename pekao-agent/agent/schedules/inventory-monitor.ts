/**
 * Schedule: inventory-monitor — 6 AM y 6 PM hora Colombia.
 * Alerta solo si hay items bajo mínimo; si no, termina en silencio.
 */
import { defineSchedule } from "eve/schedules";

export default defineSchedule({
  cron: "0 6,18 * * *",
  timezone: "America/Bogota",

  content: `
Realiza un chequeo de inventario siguiendo estos pasos EXACTOS:

1. Llama a la herramienta "get-low-stock" sin parámetros para revisar todas las sucursales.

2. Si el resultado tiene "hasAlerts": false:
   — NO hagas nada más. NO llames a "send-alert". Termina aquí.
   — Todo está bien.

3. Si el resultado tiene "hasAlerts": true, construye el siguiente mensaje:

⚠️ ALERTA DE INVENTARIO — Punto Play Pausa
📅 Revisado: [checkedAt del resultado]
━━━━━━━━━━━━━━━━━━━━━━━━━

[N] item(s) por debajo del mínimo:

[Para cada item en la lista:]
• [name] ([type]) — [store]
  Actual: [stock_actual] / Mínimo: [stock_minimo]

━━━━━━━━━━━━━━━━━━━━━━━━━
📋 Acción requerida: Reabastecer antes de la próxima apertura.

4. Llama a "send-alert" con:
   - type: "inventory_alert"
   - title: "⚠️ Inventario bajo — [N] item(s) en alerta"
   - body: el mensaje completo construido en el paso 3
   - urgent: true si hay más de 5 items en alerta, false si son 1-5
`.trim(),
});
