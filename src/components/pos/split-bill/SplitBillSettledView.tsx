import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { CheckCircle2, Printer } from "lucide-react";
import { formatCOP } from "@/lib/currency";
import type { SplitClient } from "@/hooks/useSplitBill";

interface SplitBillSettledViewProps {
  total: number;
  activeClients: SplitClient[];
  /** Recibe la posición del cliente en activeClients (no entre los pagados). */
  onViewReceipt: (idx: number) => void;
  onFinishCheckout: () => void;
}

/** Cuenta totalmente pagada: facturas generadas y cierre de la venta. */
export function SplitBillSettledView({ total, activeClients, onViewReceipt, onFinishCheckout }: SplitBillSettledViewProps) {
  // Se conserva la posición original: con clientes sin productos en medio, la posición entre los
  // pagados no coincide con la de activeClients y abría el comprobante de otro cliente.
  const paidClients = activeClients.map((client, idx) => ({ client, idx })).filter(({ client }) => client.paid);

  return (
    <VStack gap={5} hAlign="center">
      <CheckCircle2 size={56} aria-hidden className="text-emerald-500" />
      <VStack gap={1} hAlign="center">
        <Heading level={3}>Cuenta totalmente pagada</Heading>
        <Text type="supporting">
          Se procesaron todos los pagos parciales por un total de {formatCOP(total)}.
        </Text>
      </VStack>

      <List hasDividers header={<Text weight="semibold">Facturas generadas ({paidClients.length})</Text>}>
        {paidClients.map(({ client, idx }) => (
          <ListItem
            key={client.id}
            label={client.name}
            description={`ID venta: ${client.orderData?.id ? client.orderData.id.slice(0, 8) : "Local"}`}
            endContent={
              <HStack gap={3} vAlign="center">
                <Text weight="bold" color="accent">
                  {formatCOP(client.amount)}
                </Text>
                <Button label={`Ver comprobante de ${client.name}`} size="sm" icon={<Printer size={14} />} onClick={() => onViewReceipt(idx)}>
                  Ver
                </Button>
              </HStack>
            }
          />
        ))}
      </List>

      <Button label="Nueva venta / Finalizar" variant="primary" size="lg" width="100%" onClick={onFinishCheckout} />
    </VStack>
  );
}
