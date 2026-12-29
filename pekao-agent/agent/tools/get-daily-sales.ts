/**
 * Tool: get-daily-sales
 *
 * Consulta en Supabase el resumen de ventas de un día dado.
 * Por defecto retorna el día anterior (ayer).
 * Agrupa por sucursal e incluye: total de ingresos, número de órdenes,
 * ticket promedio y los 3 productos más vendidos.
 */
import { defineTool } from "eve/tools";
import { getDayRange } from "../lib/bogota";
import { fetchAll } from "../lib/paginate";
import { getSupabase } from "../lib/supabase";

export default defineTool({
  description:
    "Genera el resumen de ventas del día anterior por sucursal: ingresos totales, número de órdenes, ticket promedio y top 3 productos más vendidos.",

  inputSchema: {
    type: "object",
    properties: {
      store_id: {
        type: "string",
        description:
          "Opcional: UUID de la sucursal. Si se omite, consolida todas las sucursales.",
      },
      date_override: {
        type: "string",
        description:
          "Opcional: Fecha en formato ISO (YYYY-MM-DD) para reportes históricos. Por defecto usa ayer.",
      },
    },
    required: [],
  },

  async execute(input) {
    const { store_id, date_override } = input as { store_id?: string; date_override?: string };
    const range = getDayRange(date_override);
    const supabase = getSupabase();

    // Consulta de órdenes completadas
    const orders = await fetchAll((from, to) => {
      let query = supabase
        .from("orders")
        .select("id, total, store_id, stores ( name ), order_items ( qty, name, price )")
        .eq("status", "completed")
        .gte("created_at", range.start)
        .lt("created_at", range.end);
      if (store_id) query = query.eq("store_id", store_id);
      return query.order("id").range(from, to);
    }).catch((error: Error) => {
      throw new Error(`Error consultando ventas: ${error.message}`);
    });

    if (orders.length === 0) {
      return {
        hasSales: false,
        date: range.label,
        totalOrders: 0,
        totalRevenue: 0,
        averageTicket: 0,
        byStore: [],
        topProducts: [],
      };
    }

    // Agrupar por sucursal
    const byStore: Record<
      string,
      { name: string; orders: number; revenue: number }
    > = {};
    const productCounts: Record<string, { name: string; qty: number }> = {};

    for (const order of orders) {
      const store = order.stores as unknown as Record<string, unknown> | null;
      const storeName = (store?.name as string) ?? "Sin sucursal";
      const sid = order.store_id as string;

      if (!byStore[sid]) {
        byStore[sid] = { name: storeName, orders: 0, revenue: 0 };
      }
      byStore[sid].orders += 1;
      byStore[sid].revenue += Number(order.total ?? 0);

      // Contar productos
      const items = (order.order_items as Record<string, unknown>[]) ?? [];
      for (const item of items) {
        const key = item.name as string;
        if (!productCounts[key]) {
          productCounts[key] = { name: key, qty: 0 };
        }
        productCounts[key].qty += Number(item.qty ?? 0);
      }
    }

    const totalRevenue = orders.reduce(
      (sum, o) => sum + Number(o.total ?? 0),
      0
    );
    const totalOrders = orders.length;

    const topProducts = Object.values(productCounts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 3);

    return {
      hasSales: true,
      date: range.label,
      totalOrders,
      totalRevenue: Math.round(totalRevenue),
      averageTicket: Math.round(totalRevenue / totalOrders),
      byStore: Object.values(byStore).map((s) => ({
        ...s,
        revenue: Math.round(s.revenue),
        averageTicket: Math.round(s.revenue / s.orders),
      })),
      topProducts,
      generatedAt: new Date().toLocaleString("es-CO", {
        timeZone: "America/Bogota",
      }),
    };
  },
});
