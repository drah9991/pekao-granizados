/**
 * Tool: send-alert
 *
 * Envía un mensaje formateado al webhook de Make.com configurado.
 * Make.com recibe el payload JSON y enruta al canal configurado
 * (WhatsApp Business, Telegram, Email, etc.).
 *
 * Formato Make.com: el escenario debe tener un módulo
 * "Webhooks > Custom webhook" como trigger.
 */

import { defineTool } from "eve/tools";
import { postWebhook } from "../lib/webhook";

export default defineTool({
  description:
    "Envía una notificación estructurada al webhook de Make.com para que sea distribuida por el canal configurado (WhatsApp, Telegram, email, etc.).",

  inputSchema: {
    type: "object",
    properties: {
      type: {
        type: "string",
        enum: ["inventory_alert", "daily_report", "info"],
        description: "Tipo de notificación. Define el enrutamiento en Make.com.",
      },
      title: {
        type: "string",
        description: "Título corto del mensaje (máx 80 caracteres).",
      },
      body: {
        type: "string",
        description: "Cuerpo completo del mensaje. Puede incluir saltos de línea.",
      },
      urgent: {
        type: "boolean",
        description:
          "Si true, Make.com puede priorizar el canal (ej. llamada en vez de mensaje).",
      },
    },
    required: ["type", "title", "body"],
  },

  async execute(input) {
    const { type, title, body, urgent = false } = input as {
      type: "inventory_alert" | "daily_report" | "info";
      title: string;
      body: string;
      urgent?: boolean;
    };

    // Payload estructurado para Make.com
    // En Make.com puedes usar {{body.type}}, {{body.title}}, {{body.body}}, etc.
    const payload = {
      type,           // "inventory_alert" | "daily_report" | "info"
      title,          // Úsalo como asunto de email o primera línea de WhatsApp
      body,           // Cuerpo completo del mensaje
      urgent,         // Boolean — Make.com puede bifurcar el flujo según esto
      metadata: {
        source: "pekao-agent",
        business: "Punto Play Pausa",
        sentAt: new Date().toISOString(),
        timezone: "America/Bogota",
        localTime: new Date().toLocaleString("es-CO", {
          timeZone: "America/Bogota",
          dateStyle: "short",
          timeStyle: "short",
        }),
      },
    };

    await postWebhook(process.env.NOTIFY_WEBHOOK_URL, payload);

    return {
      success: true,
      deliveredTo: "Make.com",
      type,
      urgent,
      deliveredAt: new Date().toLocaleString("es-CO", {
        timeZone: "America/Bogota",
      }),
    };
  },
});
