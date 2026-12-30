// Fachada ligera de Sentry: el SDK (~100 KB min) no va en el bundle inicial; se descarga en
// paralelo al arrancar. Las llamadas hechas antes de que cargue se encolan en la promesa.
// Contrapartida: errores no capturados en los primeros milisegundos (antes de cargar) se pierden.
type SentryModule = typeof import("@sentry/react");

let sentryPromise: Promise<SentryModule | null> = Promise.resolve(null);

// El login OAuth vuelve con los tokens en la URL (#access_token=...): no deben llegar a Sentry.
const TOKEN_PARAM = /\b((?:access|refresh|provider|provider_refresh)_token=)[^&"\\\s]+/g;

// No se serializa el evento: trae objetos internos del SDK con referencias circulares
// (sdkProcessingMetadata -> cliente -> replay). Solo se recorren arreglos y objetos simples.
export function scrubTokens<T>(payload: T): T {
  const seen = new Map<object, unknown>();
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") return value.replace(TOKEN_PARAM, "$1[filtrado]");
    if (value === null || typeof value !== "object") return value;
    const isArray = Array.isArray(value);
    const proto = Object.getPrototypeOf(value);
    if (!isArray && proto !== Object.prototype && proto !== null) return value;
    if (seen.has(value)) return seen.get(value);

    const copy = (isArray ? [] : {}) as Record<string, unknown>;
    seen.set(value, copy);
    for (const [key, item] of Object.entries(value)) copy[key] = walk(item);
    return copy;
  };
  return walk(payload) as T;
}

export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;

  if (!dsn) {
    console.warn("[Sentry] No DSN configured — error tracking disabled. Set VITE_SENTRY_DSN in your .env file.");
    return;
  }

  sentryPromise = import("@sentry/react").then((Sentry) => {
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE, // 'development' | 'production'
    enabled: import.meta.env.PROD,      // only send in production
    integrations: [
      Sentry.browserTracingIntegration(),
    ],
    ignoreErrors: [
      "Failed to execute 'selectNode' on 'Range'",
      "is not a valid JavaScript MIME type",
      "Failed to fetch dynamically imported module",
      "ChunkLoadError",
      "favorites is not defined"
    ],
    // Performance monitoring
    tracesSampleRate: 0.3,  // 30% of transactions
    // Session Replay
    replaysSessionSampleRate: 0.1,  // 10% of sessions
    replaysOnErrorSampleRate: 1.0,  // 100% of sessions with errors
    // Filtering
    beforeSend(event) {
      // Don't send events in development
      if (import.meta.env.DEV) return null;
      return scrubTokens(event);
    },
    beforeSendTransaction: (event) => scrubTokens(event),
    beforeBreadcrumb: (breadcrumb) => scrubTokens(breadcrumb),
  });

  // Replay (~300 KB) se descarga del CDN de Sentry cuando el navegador está libre, no en el bundle.
  // Solo en producción: en dev Sentry está deshabilitado y no tiene sentido descargarlo.
  if (import.meta.env.PROD) {
    const loadReplay = () =>
      Sentry.lazyLoadIntegration("replayIntegration")
        .then((replayIntegration) =>
          // Los replays no deben llevar nombres, teléfonos ni documentos de clientes (Ley 1581).
          Sentry.addIntegration(replayIntegration({ maskAllText: true, blockAllMedia: true })),
        )
        .catch(() => {
          // CDN bloqueado (adblock/offline): seguir sin replay.
        });
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadReplay, { timeout: 10_000 });
    else setTimeout(loadReplay, 3_000);
  }
  return Sentry;
  }).catch(() => null); // Sin red / adblock: la app sigue sin telemetría.
}

// Helper to capture errors manually
export function captureError(error: Error, context?: Record<string, unknown>) {
  if (import.meta.env.PROD) {
    sentryPromise.then((Sentry) => Sentry?.captureException(error, { extra: context }));
  } else {
    console.error("[Sentry Dev]", error, context);
  }
}

// Helper to identify the logged-in user
export function identifyUser(user: { id: string; email?: string; name?: string }) {
  sentryPromise.then((Sentry) =>
    Sentry?.setUser({
      id: user.id,
      email: user.email,
      username: user.name,
    }),
  );
}

// Clear user on logout
export function clearUser() {
  sentryPromise.then((Sentry) => Sentry?.setUser(null));
}
