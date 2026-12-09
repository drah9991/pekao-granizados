import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { formatCOP } from "@/lib/currency";
import type { SplitClient } from "@/hooks/useSplitBill";
import { formatQuantity } from "./splitBillFormat";

const PAYMENT_LABELS: Record<string, string> = {
  cash: "💵 Efectivo",
  card: "💳 Tarjeta",
  transfer: "📱 Transferencia",
  qr: "🤳 QR",
  split: "🌓 Mixto (Efe + Tra)",
};

interface SplitBillReceiptDialogProps {
  client: SplitClient;
  onClose: () => void;
}

/** Comprobante de una de las ventas de una cuenta dividida. */
export function SplitBillReceiptDialog({ client, onClose }: SplitBillReceiptDialogProps) {
  const order = client.orderData;
  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <Dialog isOpen onOpenChange={handleOpenChange} width={448} maxHeight="85dvh">
      <Layout
        header={
          <DialogHeader title="Comprobante de pago" subtitle={`${client.name} - Cuenta dividida`} onOpenChange={handleOpenChange} />
        }
        content={
          <LayoutContent>
            <VStack gap={4}>
              <Card variant="muted" padding={4}>
                <VStack gap={1} hAlign="center">
                  <Text type="supporting">Total pagado</Text>
                  <Text type="display-3" weight="bold" color="accent">
                    {formatCOP(client.amount)}
                  </Text>
                  <Text type="supporting">Método: {PAYMENT_LABELS[client.paymentMethod ?? ""] ?? ""}</Text>
                </VStack>
              </Card>

              <List hasDividers density="compact" header={<Text weight="semibold">Detalle de productos:</Text>}>
                {client.items.map((item) => (
                  <ListItem
                    key={item.id}
                    label={`${formatQuantity(item.quantity)}x ${item.name}`}
                    endContent={<Text weight="bold">{formatCOP(item.price * item.quantity)}</Text>}
                  />
                ))}
              </List>

              <VStack gap={0.5} hAlign="center">
                <Text type="supporting">Orden #{order.id.slice(0, 8)}</Text>
                <Text type="supporting">{new Date(order.created_at).toLocaleString("es")}</Text>
              </VStack>
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <Button label="Cerrar" variant="primary" width="100%" onClick={onClose} />
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}
