import { 
  LayoutDashboard, 
  ShoppingCart, 
  Calculator, 
  ReceiptText, 
  BarChart3, 
  Megaphone, 
  Database, 
  Settings,
  Package,
  Users as UsersIcon,
  ClipboardList,
  Activity,
  Store as StoreIcon,
  Palette,
  Shield,
  Building2,
  Receipt,
  Ruler,
  Tag,
  Bell,
  UserCog,
  FileText,
  Users,
  FlaskConical,
  CreditCard,
  MonitorPlay,
  Truck,
  XCircle,
  Gift,
  Heart,
  ClipboardCheck
} from "lucide-react";
import { NavGroup } from "@/types/navigation";

export const navConfig: NavGroup[] = [
  {
    label: "Operación",
    roles: ["admin", "cashier", "manager"],
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "cashier", "manager"] },
      { label: "POS", href: "/pos", icon: ShoppingCart, roles: ["admin", "cashier", "manager"] },
      { label: "Comandas", href: "/comanda", icon: ClipboardCheck, roles: ["admin", "cashier", "manager"] },
      { label: "Menú Digital", href: "/digital-menu", icon: MonitorPlay, roles: ["admin", "cashier", "manager"] },
      { label: "Cuadre de Caja", href: "/cash-reconciliations", icon: Calculator, roles: ["admin", "cashier", "manager"] },
      { label: "Gastos", href: "/expenses", icon: CreditCard, roles: ["admin", "manager"] },
      { label: "Ventas", href: "/sales", icon: ReceiptText, roles: ["admin", "cashier", "manager"] },
      { label: "Pedidos Cancelados", href: "/sales/canceled", icon: XCircle, roles: ["admin", "cashier", "manager"] },
      { label: "Preparación", href: "/preparation", icon: FlaskConical, roles: ["admin", "cashier", "manager"] },
      { label: "Facturas", href: "/invoices", icon: FileText, roles: ["admin", "cashier", "manager"] },
    ]
  },
  {
    label: "Análisis",
    roles: ["admin", "manager"],
    items: [
      { label: "Reportes", href: "/reports", icon: BarChart3, roles: ["admin", "manager"] },
      { label: "Marketing", href: "/marketing", icon: Megaphone, roles: ["admin", "manager"] },
      { label: "Fidelización", href: "/crm/loyalty", icon: Heart, roles: ["admin", "manager"] },
      { label: "Embajadores", href: "/settings/affiliates", icon: Gift, roles: ["admin"] },
    ]
  },
  {
    label: "Sistema",
    roles: ["admin", "manager"],
    items: [
      {
        label: "Maestros",
        href: "#",
        icon: Database,
        type: "collapsible",
        roles: ["admin", "manager"],
        children: [
          { label: "Productos", href: "/products", icon: Tag, roles: ["admin", "manager"] },
          { label: "Proveedores", href: "/catalog/inventory/suppliers", icon: Truck, roles: ["admin", "manager"] },
          { label: "Inventario", href: "/inventory", icon: Package, roles: ["admin", "manager"] },
          { label: "Recetas", href: "/recipes", icon: FileText, roles: ["admin", "manager"] },
          { label: "Sucursales", href: "/stores", icon: StoreIcon, roles: ["admin"] },
          { label: "Kardex", href: "/movements", icon: ClipboardList, roles: ["admin", "manager"] },
        ]
      },
      {
        label: "Configuración",
        href: "#",
        icon: Settings,
        type: "collapsible",
        roles: ["admin", "manager"],
        children: [
          { label: "Branding Visual", href: "/settings?tab=branding", icon: Palette, roles: ["admin"] },
          { label: "Roles de Sistema", href: "/settings?tab=roles", icon: Shield, roles: ["admin"] },
          { label: "Perfil de Negocio", href: "/settings?tab=business", icon: Building2, roles: ["admin"] },
          { label: "Plantillas Recibos", href: "/settings?tab=receipts", icon: Receipt, roles: ["admin"] },
          { label: "Tamaños Estándar", href: "/settings?tab=sizes", icon: Ruler, roles: ["admin"] },
          { label: "Acrónimos SKU", href: "/settings?tab=sku", icon: Tag, roles: ["admin"] },
          { label: "Tipos Operativos", href: "/settings?tab=product_types", icon: Package, roles: ["admin"] },
          { label: "Categorías ERP", href: "/settings?tab=categories", icon: Tag, roles: ["admin", "manager"] },
          { label: "Alertas y Notificaciones", href: "/settings?tab=notifications", icon: Bell, roles: ["admin", "manager"] },
          { label: "Usuarios del Sistema", href: "/users", icon: UserCog, roles: ["admin"] },
          { label: "Clientes CRM", href: "/customers", icon: UsersIcon, roles: ["admin", "manager"] },
        ]
      }
    ]
  },
  {
    label: "Panel Maestro",
    roles: ["superadmin"],
    items: [
      { label: "Panel SaaS", href: "/superadmin", icon: Shield, roles: ["superadmin"] },
    ]
  }
];
