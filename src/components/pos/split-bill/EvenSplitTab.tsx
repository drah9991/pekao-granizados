import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { formatCOP } from "@/lib/currency";
import type { SplitClient } from "@/hooks/useSplitBill";
import { PaidToken, Stepper } from "./splitBillShared";

const MIN_PARTS = 2;
const MAX_PARTS = 10;

interface EvenSplitTabProps {
  evenCount: number;
  evenClients: SplitClient[];
  paidCount: number;
  onEvenCountChange: (delta: number) => void;
  onOpenPayment: (idx: number) => void;
}

/** División por partes iguales: cuántas partes y el cobro de cada una. */
export function EvenSplitTab({ evenCount, evenClients, paidCount, onEvenCountChange, onOpenPayment }: EvenSplitTabProps) {
  const isLocked = paidCount > 0;

  return (
    <VStack gap={4}>
      <Card variant="muted" padding={4}>
        <HStack justify="between" vAlign="center" gap={3}>
          <VStack gap={0.5}>
            <Text weight="semibold">¿En cuántas partes dividimos?</Text>
            <Text type="supporting">El valor se distribuirá en partes iguales.</Text>
          </VStack>
          <Stepper
            value={evenCount}
            decreaseLabel="Menos partes"
            increaseLabel="Más partes"
            canDecrease={evenCount > MIN_PARTS && !isLocked}
            canIncrease={evenCount < MAX_PARTS && !isLocked}
            onDecrease={() => onEvenCountChange(-1)}
            onIncrease={() => onEvenCountChange(1)}
          />
        </HStack>
      </Card>

      <List hasDividers>
        {evenClients.map((client, idx) => (
          <ListItem
            key={client.id}
            label={client.name}
            description={`Cuenta partida ${idx + 1}`}
            endContent={
              <HStack gap={3} vAlign="center">
                <Text weight="bold">{formatCOP(client.amount)}</Text>
                <PaidToken isPaid={client.paid} />
                {!client.paid && (
                  <Button label={`Cobrar a ${client.name}`} variant="primary" size="sm" onClick={() => onOpenPayment(idx)}>
                    Cobrar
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
