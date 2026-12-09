import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { VStack } from "@astryxdesign/core/VStack";
import { Plus } from "lucide-react";
import { formatCOP } from "@/lib/currency";
import type { CartItem } from "@/lib/pos-types";
import type { SplitClient } from "@/hooks/useSplitBill";
import { formatQuantity } from "./splitBillFormat";
import { PaidToken, Stepper } from "./splitBillShared";

const MAX_CLIENTS = 6;
const MIN_CLIENTS = 2;

interface ItemsSplitTabProps {
  cart: CartItem[];
  itemsClients: SplitClient[];
  isEverythingAssigned: boolean;
  paidCount: number;
  getUnassignedQuantity: (itemId: string, clientsList: SplitClient[]) => number;
  onAdjustItemQuantity: (clientIndex: number, itemId: string, delta: number) => void;
  onAddClient: () => void;
  onRemoveClient: (clientIndex: number) => void;
  onOpenPayment: (idx: number) => void;
}

/** División por artículos: a la izquierda se reparten las unidades, a la derecha se cobra a cada cliente. */
export function ItemsSplitTab(props: ItemsSplitTabProps) {
  return (
    <VStack gap={4}>
      {!props.isEverythingAssigned && (
        <Banner
          status="warning"
          title="Asignación pendiente"
          description="Para poder cobrar a los clientes, distribuye primero todas las unidades de los productos."
        />
      )}
      <Grid columns={{ minWidth: 320 }} gap={4}>
        <ItemAllocation {...props} />
        <ClientsColumn {...props} />
      </Grid>
    </VStack>
  );
}

function ItemAllocation({ cart, itemsClients, isEverythingAssigned, getUnassignedQuantity, onAdjustItemQuantity }: ItemsSplitTabProps) {
  return (
    <VStack gap={3}>
      <HStack justify="between" vAlign="center">
        <Text weight="semibold">Distribución de productos</Text>
        {isEverythingAssigned ? (
          <Token label="Todo asignado" size="sm" color="green" />
        ) : (
          <Token label="Pendiente de asignar" size="sm" color="orange" />
        )}
      </HStack>

      {cart.map((item) => {
        const unassigned = getUnassignedQuantity(item.id, itemsClients);
        return (
          <Card key={item.id} variant="muted" padding={3}>
            <VStack gap={2}>
              <HStack justify="between" vAlign="start" gap={2}>
                <VStack gap={0.5}>
                  <Text weight="semibold">{item.name}</Text>
                  <Text type="supporting">
                    Cant: {item.quantity} × {formatCOP(item.price)}
                  </Text>
                </VStack>
                <Token label={`Disp: ${unassigned}`} size="sm" color={unassigned > 0 ? "orange" : "green"} />
              </HStack>
              <Grid columns={2} gap={2}>
                {itemsClients.map((client, clientIdx) => {
                  const clientQty = client.items.find((i) => i.id === item.id)?.quantity ?? 0;
                  return (
                    <HStack key={client.id} justify="between" vAlign="center" gap={1}>
                      <Text type="supporting">{client.name}</Text>
                      <Stepper
                        size="sm"
                        value={clientQty}
                        decreaseLabel={`Quitar ${item.name} de ${client.name}`}
                        increaseLabel={`Asignar ${item.name} a ${client.name}`}
                        canDecrease={clientQty > 0 && !client.paid}
                        canIncrease={unassigned > 0 && !client.paid}
                        onDecrease={() => onAdjustItemQuantity(clientIdx, item.id, -1)}
                        onIncrease={() => onAdjustItemQuantity(clientIdx, item.id, 1)}
                      />
                    </HStack>
                  );
                })}
              </Grid>
            </VStack>
          </Card>
        );
      })}
    </VStack>
  );
}

function clientDescription(client: SplitClient) {
  if (client.items.length === 0) return "Sin productos asignados";
  return client.items.map((i) => `${formatQuantity(i.quantity)}× ${i.name}`).join(", ");
}

function ClientsColumn({ itemsClients, isEverythingAssigned, paidCount, onAddClient, onRemoveClient, onOpenPayment }: ItemsSplitTabProps) {
  const canRemove = itemsClients.length > MIN_CLIENTS && paidCount === 0;

  return (
    <VStack gap={3}>
      <HStack justify="between" vAlign="center">
        <Text weight="semibold">Clientes compartiendo ({itemsClients.length})</Text>
        <Button
          label="Agregar cliente"
          size="sm"
          icon={<Plus size={14} />}
          isDisabled={itemsClients.length >= MAX_CLIENTS || paidCount > 0}
          onClick={onAddClient}
        />
      </HStack>

      <List hasDividers>
        {itemsClients.map((client, idx) => (
          <ListItem
            key={client.id}
            label={<Text weight="semibold">{client.name}</Text>}
            description={
              <VStack gap={0.5}>
                <Text type="supporting">{clientDescription(client)}</Text>
                <Text type="supporting">Subtotal: {formatCOP(client.subtotal)}</Text>
              </VStack>
            }
            endContent={
              <HStack gap={2} vAlign="center">
                <Text weight="bold">{formatCOP(client.amount)}</Text>
                {client.paid && <PaidToken isPaid />}
                {!client.paid && client.items.length > 0 && (
                  <Button
                    label={`Cobrar a ${client.name}`}
                    variant="primary"
                    size="sm"
                    isDisabled={!isEverythingAssigned}
                    onClick={() => onOpenPayment(idx)}
                  >
                    Cobrar
                  </Button>
                )}
                {!client.paid && canRemove && (
                  <Button label={`Quitar ${client.name}`} variant="ghost" size="sm" onClick={() => onRemoveClient(idx)}>
                    Quitar
                  </Button>
                )}
              </HStack>
            }
          />
        ))}
      </List>
    </VStack>
  );
}
