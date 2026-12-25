interface StockSource {
  store_stock?: Array<{ qty: number | null }> | null;
  recipes?: Array<{ inventory_items?: { stock?: number | null; is_mixture?: boolean | null } | null }> | null;
  category_id?: string | null;
  category?: string | null;
  type?: string | null;
}

type StockInfo = { stock: number; mixtureStock: number; has_recipe: boolean };
// Con filas sin tipar (Record) solo se conocen los campos calculados; con filas tipadas se conservan.
type WithStock<T> = string extends keyof T ? StockInfo : Omit<T, keyof StockInfo> & StockInfo;

export const mapProductStock = <T extends StockSource>(p: T, typesData: Record<string, unknown>[]) => {
  let stock = p.store_stock?.[0]?.qty ?? 0;
  let mixtureStock = 0;

  const typeCfg = (typesData || []).find((t: Record<string, unknown>) => t.code === p.category_id || t.code === p.type);
  const isMixtureTracked = typeCfg?.track_mixture_inventory ?? (p.type === "granizado" || p.category === "Granizado");

  if (isMixtureTracked) {
    const mixtureRecipe = (p.recipes || []).find(
      (r) => r.inventory_items?.is_mixture === true
    );
    if (mixtureRecipe) {
      mixtureStock = mixtureRecipe.inventory_items?.stock ?? 0;
    }
  } else {
    const firstRecipe = (p.recipes || [])[0];
    if (firstRecipe && firstRecipe.inventory_items) {
      mixtureStock = firstRecipe.inventory_items.stock ?? 0;
      // For non-mixtures, if store_stock is 0, use inventory stock as fallback
      if (stock === 0) stock = mixtureStock;
    }
  }

  const has_recipe = p.recipes && p.recipes.length > 0;

  return { ...p, stock, mixtureStock, has_recipe } as WithStock<T>;
};
