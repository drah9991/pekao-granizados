import React from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { VStack } from "@astryxdesign/core/VStack";
import { CheckCircle2, CloudUpload, RotateCcw, Wifi, WifiOff } from "lucide-react";
import { formatCOP } from "@/lib/currency";
import type { OfflineOrder } from "@/lib/OfflineService";
import type { FailedSyncOrder } from "@/store/useSyncStore";
import { formatSyncDate, orderLabel, orderTotal, paymentMethodLabel, summarizeItems } from "./sync/syncOrderFormat";

interface SyncDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pendingOrders: OfflineOrder[];
  failedOrders: FailedSyncOrder[];
  onRetryFailed: (id: string) => void;
  isOnline: boolean;
  isProcessing: boolean;
  onSync: () => Promise<void>;
  checkPendingOrders: () => Promise<void>;
}

export default function SyncDrawer({
  isOpen,
  onClose,
  pendingOrders,
  failedOrders,
  onRetryFailed,
  isOnline,
  isProcessing,
  onSync,
  checkPendingOrders,
}: SyncDrawerProps) {
  React.useEffect(() => {
    if (isOpen) {
      checkPendingOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  const pendingCount = pendingOrders.length;

  return (
    <Drawer isOpen={isOpen} onOpenChange={handleOpenChange} label="Sincronización offline" width={448}>
      <Layout
        header={
          <DrawerHeader
            title="Sincronización offline"
            subtitle="Ventas guardadas en este equipo que aún no llegan a la nube."
            onOpenChange={handleOpenChange}
            endContent={
              <Token
                size="sm"
                color={isOnline ? "green" : "orange"}
                icon={isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
                label={isOnline ? "En línea" : "Sin conexión"}
              />
            }
          />
        }
        content={
          <LayoutContent>
            <VStack gap={4}>
              {failedOrders.length > 0 && (
                <Banner
                  status="error"
                  title={`Ventas rechazadas por el servidor (${failedOrders.length})`}
                  description="Ya se cobraron pero no quedaron registradas. Revisa el motivo y reintenta, o repórtalas al administrador."
                  collapsible={false}
                >
                  <List>
                    {failedOrders.map((order) => (
                      <ListItem
                        key={order.id}
                        label={`${orderLabel(order.id)} · ${formatCOP(orderTotal(order.payload))}`}
                        description={
                          <VStack gap={0.5}>
                            <Text type="supporting">{formatSyncDate(order.timestamp)}</Text>
                            <Text type="supporting">
                              {order.error.code && <Text type="code">[{order.error.code}]</Text>}{" "}
                              {order.error.message || "Sin detalle del error"}
                            </Text>
                          </VStack>
                        }
                        endContent={
                          <Button
                            size="sm"
                            label={`Reintentar ${orderLabel(order.id)}`}
                            icon={<RotateCcw size={14} />}
                            onClick={() => onRetryFailed(order.id)}
                          >
                            Reintentar
                          </Button>
                        }
                      />
                    ))}
                  </List>
                </Banner>
              )}

              {pendingCount === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 size={32} />}
                  title="Cola de sincronización vacía"
                  description="Todas las ventas están registradas en la nube."
                />
              ) : (
                <VStack gap={2}>
                  <Text type="label">Ventas pendientes ({pendingCount})</Text>
                  <List>
                    {pendingOrders.map((order) => (
                      <ListItem
                        key={order.id}
                        label={`${orderLabel(order.id)} · ${formatCOP(orderTotal(order.payload))}`}
                        description={
                          <VStack gap={0.5}>
                            <Text type="supporting">{summarizeItems(order.payload)}</Text>
                            <Text type="supporting">
                              {paymentMethodLabel(order.payload)} · {formatSyncDate(order.timestamp)}
                            </Text>
                          </VStack>
                        }
                        endContent={<Token size="sm" color="orange" label="Sin sincronizar" />}
                      />
                    ))}
                  </List>
                </VStack>
              )}
            </VStack>
          </LayoutContent>
        }
        footer={
          pendingCount > 0 ? (
            <LayoutFooter hasDivider>
              <VStack gap={2}>
                {!isOnline && <Banner status="warning" title="Necesitas internet para sincronizar" />}
                <Button
                  variant="primary"
                  size="lg"
                  width="100%"
                  icon={<CloudUpload size={18} />}
                  label={isProcessing ? "Sincronizando ventas…" : `Sincronizar ${pendingCount} ventas ahora`}
                  isLoading={isProcessing}
                  isDisabled={!isOnline}
                  onClick={() => void onSync()}
                />
              </VStack>
            </LayoutFooter>
          ) : undefined
        }
      />
    </Drawer>
  );
}
