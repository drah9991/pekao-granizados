interface MixtureCandidate {
  type?: string | null;
  category?: string | null;
  category_id?: string | null;
  tracksMixture?: boolean;
}

interface MixtureTypeConfig {
  code?: unknown;
  track_mixture_inventory?: unknown;
}

/**
 * Productos de mezcla: siempre disponibles (sin "Agotado", stock bajo ni límite de cantidad),
 * porque no hay dónde registrar preparaciones.
 */
export function isMixtureProduct(product: MixtureCandidate, types: readonly MixtureTypeConfig[] = []): boolean {
  return (
    product.tracksMixture === true ||
    product.type === "granizado" ||
    product.category === "Granizado" ||
    types.some((t) => Boolean(t.track_mixture_inventory) && (t.code === product.category_id || t.code === product.type))
  );
}
