import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllRows } from "@/lib/fetchAllRows";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { OrderWithDetails, OrderStatus, OrderItem } from "@/types/sales";
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { DateRange } from "react-day-picker";
import { playNewOrderSound, forceAudioUnlock } from "@/utils/audio";


export function useSales() {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<OrderStatus | "all">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState({ totalRevenue: 0, completedCount: 0, pendingCount: 0, avgTicket: 0, totalCount: 0 });
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({ all: 0 });
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => ({
    from: startOfWeek(new Date(), { weekStartsOn: 1 }),
    to: endOfWeek(new Date(), { weekStartsOn: 1 })
  }));
  const [quickFilter, setQuickFilter] = useState<string>("week");
  const [loading, setLoading] = useState(true);
  const [storeId, setStoreId] = useState<string | null>(null);

  // Audio preference state
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kds_audio_enabled");
      return saved !== "false";
    }
    return true;
  });

  // Dialog State
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    async function fetchStoreId() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from('profiles').select('store_id').eq('id', user.id).single();
      if (profile?.store_id) setStoreId(profile.store_id);
    }
    fetchStoreId();
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!storeId) return;
    setLoading(true);
    try {
      // 1. Fetch Aggregates for Stats (Lightweight)
      const aggPage = (rowFrom: number, rowTo: number) => {
        let aggQuery = supabase
          .from("orders")
          .select("total, status")
          .eq('store_id', storeId);

        if (dateRange?.from) {
          aggQuery = aggQuery
            .gte('created_at', startOfDay(dateRange.from).toISOString())
            .lte('created_at', endOfDay(dateRange.to ?? dateRange.from).toISOString());
        }

        return aggQuery.order('created_at').order('id').range(rowFrom, rowTo);
      };

      // Local search filtering for aggregates if search query exists
      // Note: Full text search across relations is complex in PostgREST, so we fetch lightweight rows and filter locally if needed.
      const { data: aggData, error: aggError } = await fetchAllRows(aggPage);
      if (aggError) throw aggError;
      
      let filteredAggs = aggData || [];
      
      // Compute status counts
      const sCounts: Record<string, number> = { all: filteredAggs.length };
      filteredAggs.forEach(o => {
        sCounts[o.status] = (sCounts[o.status] || 0) + 1;
      });
      setStatusCounts(sCounts);

      if (selectedStatusFilter !== "all") {
        filteredAggs = filteredAggs.filter(o => o.status === selectedStatusFilter);
      }

      const completed = filteredAggs.filter(o => o.status === 'completed');
      const totalRevenue = completed.reduce((sum, o) => sum + o.total, 0);
      const completedCount = completed.length;
      const pendingCount = filteredAggs.filter(o => o.status === 'pending').length;
      
      setStats({
        totalRevenue,
        completedCount,
        pendingCount,
        avgTicket: completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0,
        totalCount: filteredAggs.length
      });
      
      setTotalCount(filteredAggs.length);

      // 2. Fetch Paginated Data (Heavy)
      let query = supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*),
          creator_profile:profiles!orders_created_by_fkey(name),
          customer_details:customers!orders_customer_id_fkey(name, document_id, email, phone)
        `)
        .eq('store_id', storeId)
        .order("created_at", { ascending: false });

      if (selectedStatusFilter !== "all") {
        query = query.eq("status", selectedStatusFilter);
      }

      if (dateRange?.from) {
        query = query.gte('created_at', startOfDay(dateRange.from).toISOString());
        if (dateRange.to) {
          query = query.lte('created_at', endOfDay(dateRange.to).toISOString());
        } else {
          query = query.lte('created_at', endOfDay(dateRange.from).toISOString());
        }
      }

      // Pagination
      const from = (currentPage - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error } = await query;
      if (error) throw error;
      
      const fetchedOrders = (data as unknown as OrderWithDetails[]) || [];
      setOrders(fetchedOrders);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      toast.error("Error al cargar ventas: " + msg);
    } finally {
      setLoading(false);
    }
  }, [storeId, selectedStatusFilter, dateRange, currentPage, pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [storeId, selectedStatusFilter, dateRange, fetchOrders, pageSize]);

  // Realtime subscription for incoming orders to trigger KDS audio notifications
  useEffect(() => {
    if (!storeId) return;

    const channel = supabase
      .channel(`kds-orders-sync-${storeId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders', filter: `store_id=eq.${storeId}` },
        (payload) => {
          const audioSaved = localStorage.getItem('kds_audio_enabled') !== 'false';
          if (audioSaved) {
            playNewOrderSound();
          }
          // Refresh list immediately in the background
          fetchOrders();
          // Notify the user visually
          toast.success(`Nuevo pedido recibido: #${payload.new.id.slice(0, 8).toUpperCase()}`, {
            icon: "🔔"
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [storeId, fetchOrders]);

  const toggleAudio = () => {
    setIsAudioEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("kds_audio_enabled", next ? "true" : "false");
      toast.info(next ? "Audio de cocina habilitado" : "Audio de cocina silenciado", {
        icon: next ? "🔊" : "🔇"
      });
      return next;
    });
  };

  const testAudioChime = async () => {
    const success = await forceAudioUnlock();
    if (success) {
      toast.success("Sonido de prueba reproducido con éxito", { icon: "🔊" });
    } else {
      toast.error("El audio está suspendido. Haga clic aquí para interactuar con la página y probar de nuevo.", { icon: "🚫" });
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = !searchQuery ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.creator_profile?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer_details?.name?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });
  }, [orders, searchQuery]);

  const handleQuickFilterChange = (value: string) => {
    setQuickFilter(value);
    setCurrentPage(1); // Reset page on filter change
    const now = new Date();
    switch (value) {
      case "today": setDateRange({ from: startOfDay(now), to: endOfDay(now) }); break;
      case "week": setDateRange({ from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfWeek(now, { weekStartsOn: 1 }) }); break;
      case "month": setDateRange({ from: startOfMonth(now), to: endOfMonth(now) }); break;
      case "year": setDateRange({ from: startOfYear(now), to: endOfYear(now) }); break;
      case "all": setDateRange(undefined); break;
    }
  };

  const handleUpdateOrder = async (orderId: string, updates: Partial<OrderWithDetails>) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", orderId);

      if (error) throw error;
      toast.success("Orden actualizada correctamente");
      fetchOrders();
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      toast.error("Error al actualizar: " + msg);
    }
  };

  const handleViewDetails = (order: OrderWithDetails) => {
    toast("Abriendo detalles de orden: " + order.id);
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleEdit = (order: OrderWithDetails) => {
    toast("Abriendo edición de orden: " + order.id);
    setSelectedOrder(order);
    setIsEditOpen(true);
  };

  const handleCancelClick = (order: OrderWithDetails) => {
    toast("Abriendo cancelación de orden: " + order.id);
    setSelectedOrder(order);
    setIsCancelOpen(true);
  };

  const handleConfirmCancelWithReason = async (order: OrderWithDetails, reason: string) => {
    try {
      const { error } = await supabase.rpc('cancel_sale_with_stock_restore', {
        p_order_id: order.id,
        p_reason: reason
      });
      if (error) throw error;
      toast.success("Venta cancelada y stock restaurado correctamente");
      setIsCancelOpen(false);
      setSelectedOrder(null);
      fetchOrders();
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["products-grid"] });
      queryClient.invalidateQueries({ queryKey: ["tank-status"] });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      toast.error("Error al cancelar: " + msg);
    }
  };

  return {
    orders,
    filteredOrders,
    loading,
    searchQuery,
    setSearchQuery,
    selectedStatusFilter,
    setSelectedStatusFilter,
    dateRange,
    setDateRange,
    quickFilter,
    handleQuickFilterChange,
    stats,
    statusCounts,
    currentPage,
    setCurrentPage,
    totalPages: Math.ceil(totalCount / pageSize),
    pageSize,
    setPageSize,
    totalRecords: totalCount,
    refreshOrders: fetchOrders,
    isAudioEnabled,
    toggleAudio,
    testAudioChime,
    dialogs: {
      selectedOrder,
      isDetailsOpen,
      setIsDetailsOpen,
      isCancelOpen,
      setIsCancelOpen,
      isEditOpen,
      setIsEditOpen,
      handleViewDetails,
      handleEdit,
      handleCancelClick,
      handleUpdateOrder,
      handleConfirmCancel: handleConfirmCancelWithReason
    }
  };
}

