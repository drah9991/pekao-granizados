import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardCheck, Maximize } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import Layout from "@/components/Layout";
import { SoundSettings } from "@/components/comanda/SoundSettings";
import { playSound } from "@/lib/sounds";
import { OrderCard, orderNumber } from "@/components/comanda/OrderCard";
import { minutesSince, waitLabel } from "@/components/comanda/comandaTime";
import { useNewOrderAlert, useNow } from "@/components/comanda/useComandaAlerts";
import { isMissingTable, useComanda, type ComandaOrder } from "@/hooks/useComanda";
import { errorMessage } from "@/lib/errorMessage";

type View = "pending" | "delivered";

const Stat = ({ label, value }: { label: string; value: string }) => (
  <Card padding={4}>
    <VStack gap={1}>
      <Text color="secondary">{label}</Text>
      <Heading level={2}>{value}</Heading>
    </VStack>
  </Card>
);

export default function Comanda() {
  const { pending, delivered, isLoading, error, setDelivered } = useComanda();
  const [view, setView] = useState<View>("pending");
  const now = useNow();
  useNewOrderAlert(pending.map((o) => o.id), !isLoading && !error);

  const toggle = (order: ComandaOrder) => {
    const deliver = !order.deliveredAt;
    setDelivered.mutate(
      { orderId: order.id, delivered: deliver },
      {
        onSuccess: () => {
          if (!deliver) return;
          playSound("delivery");
          toast.success(`Pedido #${orderNumber(order)} entregado`, {
            action: { label: "Deshacer", onClick: () => setDelivered.mutate({ orderId: order.id, delivered: false }) },
          });
        },
      },
    );
  };

  const orders = view === "pending" ? pending : delivered.slice(0, 24);
  const oldest = pending.length ? waitLabel(minutesSince(pending[0].createdAt, now)) : "—";

  return (
    <Layout>
      <VStack gap={5} className="p-6">
        <HStack justify="between" vAlign="center" gap={3} wrap="wrap">
          <Heading level={1}>Comandas</Heading>
          <HStack gap={2}>
            <SoundSettings />
            <Button
              label="Pantalla completa"
              variant="secondary"
              isIconOnly
              icon={<Maximize size={16} />}
              onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
            />
          </HStack>
        </HStack>

        {error ? (
          <Text>
            {isMissingTable(error)
              ? "Falta activar la comanda en la base de datos (20261225000000_order_deliveries.sql)."
              : "No se pudieron cargar los pedidos: " + errorMessage(error)}
          </Text>
        ) : (
          <>
            <Grid columns={{ minWidth: 180 }} gap={3}>
              <Stat label="Por entregar" value={String(pending.length)} />
              <Stat label="Espera más larga" value={oldest} />
              <Stat label="Entregados" value={String(delivered.length)} />
            </Grid>

            <SegmentedControl label="Qué pedidos ver" value={view} onChange={(value) => setView(value as View)}>
              <SegmentedControlItem value="pending" label={`Por entregar (${pending.length})`} />
              <SegmentedControlItem value="delivered" label={`Entregados (${delivered.length})`} />
            </SegmentedControl>

            {orders.length === 0 ? (
              <EmptyState
                title={isLoading ? "Cargando…" : view === "pending" ? "Todo entregado" : "Aún no hay entregas"}
                description={view === "pending" && !isLoading ? "Los pedidos pagados aparecerán aquí solos." : undefined}
                icon={<ClipboardCheck size={40} />}
              />
            ) : (
              <Grid columns={{ minWidth: 280 }} gap={4}>
                <AnimatePresence mode="popLayout">
                  {orders.map((order) => (
                    <motion.div
                      key={order.id}
                      layout
                      initial={{ opacity: 0, scale: 0.92, y: 16 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ type: "spring", stiffness: 300, damping: 28 }}
                    >
                      <OrderCard
                        order={order}
                        now={now}
                        isBusy={setDelivered.isPending && setDelivered.variables?.orderId === order.id}
                        onToggle={() => toggle(order)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Grid>
            )}
          </>
        )}
      </VStack>
    </Layout>
  );
}
