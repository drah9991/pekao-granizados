/**
 * Link de pago de Wompi para renovar la suscripción. Sin `VITE_WOMPI_SUBSCRIPTION_LINK`
 * (código del link de pago) no hay botón: antes abría un link de prueba que no existía.
 * `referencia` lleva el id de la sede, que es lo que lee `supabase/functions/wompi-webhook`.
 */
export function buildWompiRenewalUrl(linkCode: string | undefined, storeId: string | null): string | null {
  const code = linkCode?.trim();
  if (!code || !storeId) return null;
  return `https://checkout.wompi.co/l/${encodeURIComponent(code)}?referencia=${encodeURIComponent(storeId)}`;
}
