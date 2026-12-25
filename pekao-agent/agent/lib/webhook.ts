const TIMEOUT_MS = 15_000;

/** POST al webhook. La URL es un secreto: nunca aparece en los mensajes de error. */
export async function postWebhook(url: string | undefined, payload: unknown, request = fetch) {
  if (!url) throw new Error("NOTIFY_WEBHOOK_URL no está configurada.");
  if (!url.startsWith("https://")) throw new Error("NOTIFY_WEBHOOK_URL debe empezar por https://");

  let response: Response;
  try {
    response = await request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error && error.name === "TimeoutError" ? "tiempo de espera agotado" : "error de red o URL inválida";
    throw new Error(`No se pudo contactar el webhook: ${reason}. La entrega no está confirmada.`);
  }

  if (!response.ok) throw new Error(`El webhook respondió con error ${response.status}.`);
}
