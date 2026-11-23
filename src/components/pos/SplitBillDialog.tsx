import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Split, Users } from "lucide-react";
import { toast } from "sonner";
import { formatCOP } from "@/lib/currency";
import type { CartItem } from "@/lib/pos-types";
import type { Customer } from "@/components/pos/CustomerSelection";
import type { PaymentMethod } from "@/components/pos/PaymentDialog";
import { useSplitBill } from "@/hooks/useSplitBill";
import { SplitBillSettledView } from "@/components/pos/split-bill/SplitBillSettledView";
import { SplitBillPaymentPanel } from "@/components/pos/split-bill/SplitBillPaymentPanel";
import { EvenSplitTab } from "@/components/pos/split-bill/EvenSplitTab";
import { ItemsSplitTab } from "@/components/pos/split-bill/ItemsSplitTab";
import { SplitBillReceiptDialog } from "@/components/pos/split-bill/SplitBillReceiptDialog";

interface SplitBillDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  selectedCustomer: Customer | null;
  processSale: Parameters<typeof useSplitBill>[6];
  resetCart: () => void;
}

type SplitBill = ReturnType<typeof useSplitBill>;

export default function SplitBillDialog({
  isOpen,
  onClose,
  cart,
  subtotal,
  discountAmount,
  total,
  selectedCustomer,
  processSale,
  resetCart,
}: SplitBillDialogProps) {
  const split = useSplitBill(isOpen, cart, subtotal, discountAmount, total, selectedCustomer, processSale);
  // Con pagos parciales registrados la cuenta no puede abandonarse: cada parte ya es una venta.
  const hasPendingPartials = split.paidCount > 0 && !split.isFullySettled;

  const handleOpenChange = (open: boolean) => {
    if (open) return;
    if (hasPendingPartials) {
      toast.warning("Hay pagos parciales registrados. Debes completar el cobro de la cuenta.");
      return;
    }
    onClose();
  };

  const handleFinishCheckout = () => {
    resetCart();
    onClose();
  };

  const receiptClient = split.viewingReceiptIndex !== null ? split.activeClients[split.viewingReceiptIndex] : null;

  return (
    <>
      <Dialog isOpen={isOpen} onOpenChange={handleOpenChange} width={896} maxHeight="92dvh">
        <Layout
          header={
            <DialogHeader
              title="Dividir Cuenta"
              subtitle={`Total de la Orden: ${formatCOP(total)}`}
              onOpenChange={handleOpenChange}
            />
          }
          content={
            <LayoutContent>
              <SplitBillBody split={split} cart={cart} total={total} onFinishCheckout={handleFinishCheckout} />
            </LayoutContent>
          }
          footer={
            <LayoutFooter hasDivider>
              <HStack justify="between" vAlign="center" gap={3}>
                <Text type="supporting">
                  Pagos parciales: {split.paidCount} de {split.activeClients.length} cobrados.
                </Text>
                <Button label="Cancelar / Cerrar" variant="secondary" isDisabled={hasPendingPartials} onClick={onClose} />
              </HStack>
            </LayoutFooter>
          }
        />
      </Dialog>

      {receiptClient?.orderData && (
        <SplitBillReceiptDialog client={receiptClient} onClose={() => split.setViewingReceiptIndex(null)} />
      )}
    </>
  );
}

interface SplitBillBodyProps {
  split: SplitBill;
  cart: CartItem[];
  total: number;
  onFinishCheckout: () => void;
}

function SplitBillBody({ split, cart, total, onFinishCheckout }: SplitBillBodyProps) {
  if (split.isFullySettled) {
    return (
      <SplitBillSettledView
        total={total}
        activeClients={split.activeClients}
        onViewReceipt={split.setViewingReceiptIndex}
        onFinishCheckout={onFinishCheckout}
      />
    );
  }

  if (split.activePaymentIndex !== null) {
    return (
      <SplitBillPaymentPanel
        activeClients={split.activeClients}
        activePaymentIndex={split.activePaymentIndex}
        selectedMethod={split.selectedMethod}
        onSelectMethod={split.handleSelectMethod}
        cashReceived={split.cashReceived}
        setCashReceived={split.setCashReceived}
        mixCash={split.mixCash}
        setMixCash={split.setMixCash}
        mixTransfer={split.mixTransfer}
        setMixTransfer={split.setMixTransfer}
        isSubmitProcessing={split.isSubmitProcessing}
        onCancelPayment={split.handleCancelPayment}
        onConfirmPayment={split.handleConfirmClientPayment}
      />
    );
  }

  return (
    <VStack gap={4}>
      {split.paidCount > 0 && (
        <Banner
          status="info"
          title={`Pagos procesados: ${split.paidCount} / ${split.activeClients.length}`}
          description={`Total recaudado: ${formatCOP(split.totalPaidAmount)} / ${formatCOP(total)}`}
        />
      )}

      <SegmentedControl
        label="Modo de división"
        size="lg"
        layout="fill"
        value={split.splitMode}
        onChange={(value) => split.setSplitMode(value as "even" | "items")}
      >
        <SegmentedControlItem value="even" label="Partes iguales" icon={<Users size={16} />} />
        <SegmentedControlItem value="items" label="Por artículos" icon={<Split size={16} />} />
      </SegmentedControl>

      {split.splitMode === "even" ? (
        <EvenSplitTab
          evenCount={split.evenCount}
          evenClients={split.evenClients}
          paidCount={split.paidCount}
          onEvenCountChange={split.handleEvenCountChange}
          onOpenPayment={split.handleOpenPayment}
        />
      ) : (
        <ItemsSplitTab
          cart={cart}
          itemsClients={split.itemsClients}
          isEverythingAssigned={split.isEverythingAssigned}
          paidCount={split.paidCount}
          getUnassignedQuantity={split.getUnassignedQuantity}
          onAdjustItemQuantity={split.handleAdjustItemQuantity}
          onAddClient={split.handleAddClient}
          onRemoveClient={split.handleRemoveClient}
          onOpenPayment={split.handleOpenPayment}
        />
      )}
    </VStack>
  );
}
