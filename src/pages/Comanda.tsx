import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import Layout from "@/components/Layout";
import { isMissingTable, useComanda, type ComandaOrder } from "@/hooks/useComanda";
import { errorMessage } from "@/lib/errorMessage";

const time = (iso: string) => new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
const orderNumber = (order: ComandaOrder) => order.id.slice(0, 8).toUpperCase();

function OrderCard({ order, onToggle, isBusy }: { order: ComandaOrder; onToggle: () => void; isBusy: boolean }) {
  const delivered = Boolean(order.deliveredAt);
  return (
    <Card padding={4}>
      <VStack gap={3}>
        <HStack justify="between" vAlign="center" gap={2}>
          <Heading level={3}>#{orderNumber(order)}</Heading>
          <Text color="secondary">{delivered ? `Entregado ${time(order.deliveredAt as string)}` : time(order.createdAt)}</Text>
        </HStack>
        <Text color="secondary">
          {order.customer || "Consumidor final"}
          {order.orderType === "delivery" ? " · Domicilio" : ""}
        </Text>
        <VStack gap={1}>
          {order.items.map((item) => (
            <Text key={item.id}>
              {item.qty} × {item.name}
              {item.size ? ` (${item.size})` : ""}
            </Text>
          ))}
        </VStack>
        <Button
          label={delivered ? `Deshacer entrega ${orderNumber(order)}` : `Confirmar entrega ${orderNumber(order)}`}
          variant={delivered ? "ghost" : "primary"}
          onClick={onToggle}
          isDisabled={isBusy}
        >
          {delivered ? "Deshacer" : "Confirmar entrega"}
        </Button>
      </VStack>
    </Card>
  );
}

export default function Comanda() {
  const { pending, delivered, isLoading, error, setDelivered } = useComanda();

  const list = (orders: ComandaOrder[]) => (
    <Grid columns={{ minWidth: 260 }} gap={4}>
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          isBusy={setDelivered.isPending && setDelivered.variables?.orderId === order.id}
          onToggle={() => setDelivered.mutate({ orderId: order.id, delivered: !order.deliveredAt })}
        />
      ))}
    </Grid>
  );

  return (
    <Layout>
      <VStack gap={6} className="p-6">
        <Heading level={1}>Comandas</Heading>
        {error ? (
          <Text>
            {isMissingTable(error)
              ? "Falta activar la comanda en la base de datos (20261225000000_order_deliveries.sql)."
              : "No se pudieron cargar los pedidos: " + errorMessage(error)}
          </Text>
        ) : (
          <>
            <VStack gap={3}>
              <Heading level={2}>Por entregar ({pending.length})</Heading>
              {pending.length ? list(pending) : <Text color="secondary">{isLoading ? "Cargando…" : "No hay pedidos pendientes."}</Text>}
            </VStack>
            {delivered.length > 0 && (
              <VStack gap={3}>
                <Heading level={2}>Entregados</Heading>
                {list(delivered.slice(0, 12))}
              </VStack>
            )}
          </>
        )}
      </VStack>
    </Layout>
  );
}
