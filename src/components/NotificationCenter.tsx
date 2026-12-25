import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@/hooks/useNotifications';
import { fromDatabaseNotification, type NotificationAction } from '@/lib/notificationItems';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { Bell, X, AlertCircle, Info, CheckCircle, AlertTriangle, Trash2, Eye } from 'lucide-react';
import { useNotificationStore, type AppNotification, type NotificationLevel } from '@/store/notificationStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

const levelConfig: Record<NotificationLevel, {
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
  borderColor: string;
}> = {
  error: {
    icon: AlertCircle,
    iconColor: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 dark:bg-red-950/20',
    borderColor: 'border-red-200 dark:border-red-900/30'
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
    borderColor: 'border-yellow-200 dark:border-yellow-900/30'
  },
  success: {
    icon: CheckCircle,
    iconColor: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-950/20',
    borderColor: 'border-green-200 dark:border-green-900/30'
  },
  info: {
    icon: Info,
    iconColor: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/20',
    borderColor: 'border-blue-200 dark:border-blue-900/30'
  },
};

const DESTINATIONS: Record<string, string> = {
  '/inventory': 'Ir a Inventario',
  '/sales': 'Ir a Ventas',
  '/pos': 'Ir al POS',
  '/preparation': 'Ir a Preparación',
};

const destinationLabel = (path: string) => DESTINATIONS[path] ?? 'Abrir pantalla';

const copyDetails = (notification: AppNotification) => {
  navigator.clipboard
    .writeText([notification.title, notification.message, notification.details].filter(Boolean).join('\n'))
    .then(() => toast.success('Detalle copiado'))
    .catch(() => toast.error('No se pudo copiar'));
};

function NotificationItem({ notification, actions, onOpen, onAction, onMarkRead, onClear }: {
  notification: AppNotification;
  actions: NotificationAction[];
  onOpen: () => void;
  onAction: (path: string) => void;
  onMarkRead: (id: string) => void;
  onClear?: (id: string) => void;
}) {
  const { icon: Icon, iconColor, bgColor, borderColor } = levelConfig[notification.level];
  const timeAgo = formatTimeAgo(notification.timestamp);

  return (
    <div
      className={cn(
        'p-4 border-b transition-colors cursor-pointer hover:bg-accent/50',
        'bg-white dark:bg-slate-900/50',
        borderColor,
        !notification.read && 'bg-blue-50/50 dark:bg-blue-950/20'
      )}
      onClick={onOpen}
    >
      <div className="flex items-start gap-3">
        <div className={cn('p-2 rounded-full', bgColor)}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                <button type="button" className="text-left">{notification.title}</button>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {notification.message}
              </p>

              {notification.context && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {notification.context.component && (
                    <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700">
                      {notification.context.component}
                    </Badge>
                  )}
                  {notification.context.action && (
                    <Badge variant="outline" className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700">
                      {notification.context.action}
                    </Badge>
                  )}
                </div>
              )}

              {notification.details && (
                <pre className="mt-2 p-3 bg-slate-100 dark:bg-slate-800 rounded text-xs overflow-x-auto max-h-40 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  {notification.details}
                </pre>
              )}
            </div>

            <div className="flex items-center gap-1">
              {!notification.read && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  onClick={(e) => { e.stopPropagation(); onMarkRead(notification.id); }}
                  title="Marcar como leído"
                >
                  <Eye className="w-3.5 h-3.5" />
                </Button>
              )}
              {onClear && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                  onClick={(e) => { e.stopPropagation(); onClear(notification.id); }}
                  title="Eliminar"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mt-2">
            <p className="text-xs text-slate-500 dark:text-slate-500">{timeAgo}</p>
            <div className="flex flex-wrap justify-end gap-2" onClick={(e) => e.stopPropagation()}>
              {notification.level === 'error' && (
                <>
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => copyDetails(notification)}>
                    Copiar detalle
                  </Button>
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => window.location.reload()}>
                    Reintentar
                  </Button>
                </>
              )}
              {actions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onAction(action.path)}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationCenter() {
  const local = useNotificationStore();
  const remote = useNotifications();
  const navigate = useNavigate();
  const { userRole } = useAuth();
  const [open, setOpen] = useState(false);
  const { clearAll, clearNotification } = local;

  const notifications = [
    ...local.notifications.map((n) => ({ ...n, isRemote: false })),
    ...remote.notifications.map((n) => ({ ...fromDatabaseNotification(n), isRemote: true })),
  ].sort((a, b) => b.timestamp - a.timestamp);
  const unreadCount = local.unreadCount + remote.unreadCount;

  const handleMarkAllRead = () => {
    local.markAllAsRead();
    remote.markAllAsRead();
  };

  // Inventario es solo de admin y gerente: a los demás no se les ofrece.
  const canOpen = (path: string) =>
    !path.startsWith('/inventory') || userRole === 'admin' || userRole === 'manager';

  const actionsFor = (notification: AppNotification): NotificationAction[] => {
    const own = (notification.context?.actions as NotificationAction[] | undefined) ?? [];
    const path = notification.context?.path as string | undefined;
    const all = own.length ? own : path ? [{ label: destinationLabel(path), path }] : [];
    return all.filter((action) => canOpen(action.path));
  };

  const openNotification = (notification: (typeof notifications)[number], path?: string) => {
    const markRead = notification.isRemote ? remote.markAsRead : local.markAsRead;
    if (!notification.read) markRead(notification.id);
    if (path && canOpen(path)) {
      setOpen(false);
      navigate(path);
    }
  };

  // Los avisos de la base son de toda la sede y no se pueden borrar: solo se quitan los de este equipo.
  const handleClearAll = () => {
    if (confirm('¿Eliminar los avisos de este equipo? Los de la sede se conservan.')) {
      clearAll();
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <Button variant="ghost" size="sm" className="relative" aria-label="Notificaciones" onClick={() => setOpen(true)}>
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs font-bold"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Custom Panel (sin Radix Sheet). Va en document.body: el backdrop-blur del
          encabezado encerraría un elemento fixed dentro de sus 64px. */}
      {createPortal(<AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/50 z-[70]"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[480px] z-[70] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-xl flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Notificaciones
                  </h2>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleMarkAllRead}
                        className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        Marcar todas
                      </Button>
                    )}
                    {local.notifications.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Eliminar avisos de este equipo"
                        title="Eliminar avisos de este equipo"
                        onClick={handleClearAll}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setOpen(false)}
                      className="h-8 w-8 p-0 text-slate-600 dark:text-slate-400"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <ScrollArea className="flex-1 bg-white dark:bg-slate-950">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                    <Bell className="w-12 h-12 text-slate-400 dark:text-slate-600 mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">No hay notificaciones</p>
                  </div>
                ) : (
                  <div>
                    {notifications.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        actions={actionsFor(notification)}
                        onOpen={() => openNotification(notification, notification.context?.path as string | undefined)}
                        onAction={(path) => openNotification(notification, path)}
                        onMarkRead={notification.isRemote ? remote.markAsRead : local.markAsRead}
                        onClear={notification.isRemote ? undefined : clearNotification}
                      />
                    ))}
                  </div>
                )}
              </ScrollArea>
            </motion.div>
          </>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return 'Hace un momento';
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
  if (seconds < 604800) return `Hace ${Math.floor(seconds / 86400)} días`;

  return new Date(timestamp).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
