import { useState } from "react";
import { Check, Clock, Undo2 } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { VStack } from "@astryxdesign/core/VStack";
import type { ComandaOrder } from "@/hooks/useComanda";
import { clockTime, minutesSince, urgencyFor, waitLabel } from "./comandaTime";

export const orderNumber = (order: ComandaOrder) => order.id.slice(0, 8).toUpperCase();

interface OrderCardProps {
  order: ComandaOrder;
  now: number;
  isBusy: boolean;
  onToggle: () => void;
}

export function OrderCard({ order, now, isBusy, onToggle }: OrderCardProps) {
  // Marcas de preparación: solo ayudan a quien arma el pedido, no se guardan.
  const [ready, setReady] = useState<Set<string>>(new Set());
  const delivered = Boolean(order.deliveredAt);
  const minutes = minutesSince(order.createdAt, now);
  const number = orderNumber(order);
  const allReady = order.items.length > 0 && ready.size === order.items.length;

  const toggleItem = (id: string) =>
    setReady((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <Card padding={4} height="100%" variant={delivered ? "muted" : urgencyFor(minutes)}>
      <VStack gap={3}>
        <HStack justify="between" vAlign="center" gap={2}>
          <Heading level={2}>#{number}</Heading>
          <Token
            size="sm"
            icon={<Clock size={12} />}
            label={delivered ? `Entregado ${clockTime(order.deliveredAt as string)}` : waitLabel(minutes)}
          />
        </HStack>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <Text weight="bold">{order.customer || "Consumidor final"}</Text>
          {order.orderType === "delivery" && <Token size="sm" color="purple" label="Domicilio" />}
          <Text color="secondary">Pagado {clockTime(order.createdAt)}</Text>
        </HStack>
        <VStack gap={1}>
          {order.items.map((item) => {
            const label = `${item.qty} × ${item.name}${item.size ? ` (${item.size})` : ""}`;
            const done = ready.has(item.id);
            return delivered ? (
              <Text key={item.id}>{label}</Text>
            ) : (
              <Button
                key={item.id}
                label={label}
                variant={done ? "ghost" : "secondary"}
                icon={done ? <Check size={16} /> : undefined}
                aria-pressed={done}
                className={done ? "justify-start line-through opacity-60" : "justify-start"}
                onClick={() => toggleItem(item.id)}
              />
            );
          })}
        </VStack>
        <Button
          label={delivered ? `Deshacer entrega ${number}` : `Confirmar entrega ${number}`}
          variant={delivered ? "ghost" : "primary"}
          size={delivered ? "sm" : "lg"}
          icon={delivered ? <Undo2 size={16} /> : <Check size={18} />}
          onClick={onToggle}
          isDisabled={isBusy}
          isLoading={isBusy}
        >
          {delivered ? "Deshacer" : allReady ? "¡Listo! Entregar" : "Confirmar entrega"}
        </Button>
      </VStack>
    </Card>
  );
}
