import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { VStack } from "@astryxdesign/core/VStack";
import { CreditCard, DollarSign, QrCode, Smartphone, SplitSquareHorizontal } from "lucide-react";
import { formatCOP } from "@/lib/currency";
import type { PaymentMethod } from "@/components/pos/PaymentDialog";
import type { SplitClient } from "@/hooks/useSplitBill";

const PAYMENT_METHODS: { value: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { value: "cash", label: "Efectivo", icon: <DollarSign size={16} /> },
  { value: "card", label: "Tarjeta", icon: <CreditCard size={16} /> },
  { value: "transfer", label: "Transferencia", icon: <Smartphone size={16} /> },
  { value: "split", label: "Mixto", icon: <SplitSquareHorizontal size={16} /> },
  { value: "qr", label: "QR", icon: <QrCode size={16} /> },
];

const METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.value, m.label])) as Record<PaymentMethod, string>;

/** Los billetes se manejan en miles: al salir del campo el monto se redondea al mil más cercano. */
const roundToThousand = (value: string) => {
  const amount = parseFloat(value);
  return Number.isNaN(amount) ? value : String(Math.round(amount / 1000) * 1000);
};

const toAmount = (value: string) => parseFloat(value || "0");
/** Mezcla de efectivo y transferencia: se acepta un peso de diferencia por redondeo. */
const MIXED_TOLERANCE = 1;

interface SplitBillPaymentPanelProps {
  activeClients: SplitClient[];
  activePaymentIndex: number;
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  cashReceived: string;
  setCashReceived: (v: string) => void;
  mixCash: string;
  setMixCash: (v: string) => void;
  mixTransfer: string;
  setMixTransfer: (v: string) => void;
  isSubmitProcessing: boolean;
  onCancelPayment: () => void;
  onConfirmPayment: () => void;
}

/** Cobro de una parte o un cliente: método, montos y confirmación. */
export function SplitBillPaymentPanel(props: SplitBillPaymentPanelProps) {
  const { activeClients, activePaymentIndex, selectedMethod, onSelectMethod, isSubmitProcessing } = props;
  const client = activeClients[activePaymentIndex];

  return (
    <VStack gap={5}>
      <HStack justify="between" vAlign="end" gap={3}>
        <VStack gap={0.5}>
          <Text type="supporting">Procesando pago</Text>
          <Text type="large" weight="bold">
            {client.name}
          </Text>
        </VStack>
        <VStack gap={0.5} hAlign="end">
          <Text type="supporting">Monto a pagar</Text>
          <Text type="display-3" weight="bold">
            {formatCOP(client.amount)}
          </Text>
        </VStack>
      </HStack>

      <SegmentedControl
        label="Método de pago"
        size="lg"
        layout="fill"
        value={selectedMethod}
        onChange={(value) => onSelectMethod(value as PaymentMethod)}
      >
        {PAYMENT_METHODS.map((method) => (
          <SegmentedControlItem key={method.value} value={method.value} label={method.label} icon={method.icon} />
        ))}
      </SegmentedControl>

      <Card variant="muted" padding={5}>
        {selectedMethod === "cash" && <CashFields {...props} amount={client.amount} />}
        {selectedMethod === "split" && <MixedFields {...props} amount={client.amount} />}
        {selectedMethod !== "cash" && selectedMethod !== "split" && (
          <VStack gap={1} hAlign="center">
            <Text type="supporting">Confirmar recepción de pago</Text>
            <Text>Método: {METHOD_LABEL[selectedMethod]}</Text>
            <Text type="large" weight="bold">
              {formatCOP(client.amount)}
            </Text>
          </VStack>
        )}
      </Card>

      <HStack justify="end" gap={2}>
        <Button label="Volver" variant="secondary" size="lg" isDisabled={isSubmitProcessing} onClick={props.onCancelPayment} />
        <Button
          label={isSubmitProcessing ? "Procesando..." : "Confirmar pago"}
          variant="primary"
          size="lg"
          isLoading={isSubmitProcessing}
          onClick={props.onConfirmPayment}
        />
      </HStack>
    </VStack>
  );
}

type FieldsProps = SplitBillPaymentPanelProps & { amount: number };

function CashFields({ cashReceived, setCashReceived, amount }: FieldsProps) {
  const received = toAmount(cashReceived);
  const isShort = received > 0 && received < amount;
  return (
    <VStack gap={3}>
      <TextInput
        label="Monto recibido"
        inputMode="numeric"
        size="lg"
        value={cashReceived}
        onChange={(value) => setCashReceived(toAmount(value) < 0 ? "0" : value)}
        onBlur={() => setCashReceived(roundToThousand(cashReceived))}
        placeholder="0"
        status={isShort ? { type: "error", message: `Monto insuficiente. Falta: ${formatCOP(amount - received)}` } : undefined}
      />
      {received >= amount && (
        <VStack gap={0.5} hAlign="center">
          <Text type="supporting">Cambio a devolver</Text>
          <Text type="large" weight="bold" color="accent">
            {formatCOP(received - amount)}
          </Text>
        </VStack>
      )}
    </VStack>
  );
}

/** Al escribir una parte, la otra se completa con lo que falta para el total. */
function MixedFields({ mixCash, setMixCash, mixTransfer, setMixTransfer, amount }: FieldsProps) {
  const sum = toAmount(mixCash) + toAmount(mixTransfer);
  const isBalanced = Math.abs(sum - amount) < MIXED_TOLERANCE;

  const handleChange = (value: string, setOwn: (v: string) => void, setOther: (v: string) => void) => {
    const numeric = toAmount(value);
    if (numeric < 0) return;
    setOwn(value);
    if (numeric <= amount) setOther(String(Math.round(amount - numeric)));
  };

  return (
    <VStack gap={3}>
      <Text type="supporting">Pago mixto (efectivo + transferencia)</Text>
      <Grid columns={2} gap={3}>
        <TextInput
          label="Efectivo"
          inputMode="numeric"
          value={mixCash}
          onChange={(value) => handleChange(value, setMixCash, setMixTransfer)}
          onBlur={() => setMixCash(roundToThousand(mixCash))}
          placeholder="0"
        />
        <TextInput
          label="Transferencia"
          inputMode="numeric"
          value={mixTransfer}
          onChange={(value) => handleChange(value, setMixTransfer, setMixCash)}
          onBlur={() => setMixTransfer(roundToThousand(mixTransfer))}
          placeholder="0"
        />
      </Grid>
      <HStack justify="between" vAlign="center">
        <Text type="supporting">Suma registrada:</Text>
        <Token label={`${formatCOP(sum)} / ${formatCOP(amount)}`} color={isBalanced ? "green" : "red"} />
      </HStack>
    </VStack>
  );
}
