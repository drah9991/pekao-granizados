import { HStack } from "@astryxdesign/core/HStack";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Minus, Plus } from "lucide-react";

/** Estado de cobro de una parte o un cliente. */
export function PaidToken({ isPaid }: { isPaid: boolean }) {
  return isPaid ? <Token label="Pagado" size="sm" color="green" /> : <Token label="Pendiente" size="sm" color="orange" />;
}

interface StepperProps {
  value: number;
  decreaseLabel: string;
  increaseLabel: string;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  size?: "sm" | "md";
}

/** − valor + con nombres accesibles que dicen qué cambian. */
export function Stepper({ value, decreaseLabel, increaseLabel, canDecrease, canIncrease, onDecrease, onIncrease, size = "md" }: StepperProps) {
  const iconSize = size === "sm" ? 14 : 16;
  return (
    <HStack gap={1} vAlign="center">
      <IconButton label={decreaseLabel} size={size} variant="secondary" icon={<Minus size={iconSize} />} isDisabled={!canDecrease} onClick={onDecrease} />
      <Text type={size === "sm" ? "body" : "large"} weight="bold">
        {value}
      </Text>
      <IconButton label={increaseLabel} size={size} variant="secondary" icon={<Plus size={iconSize} />} isDisabled={!canIncrease} onClick={onIncrease} />
    </HStack>
  );
}
