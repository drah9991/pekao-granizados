/* eslint-disable @typescript-eslint/no-explicit-any */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      customers: {
        Row: {
          addresses: Json | null
          created_at: string | null
          document_id: string | null
          email: string | null
          id: string
          last_order_at: string | null
          name: string | null
          phone: string | null
          total_spent: number | null
          profile_id: string | null
        }
        Insert: {
          addresses?: Json | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          phone?: string | null
          total_spent?: number | null
          profile_id?: string | null
        }
        Update: {
          addresses?: Json | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          phone?: string | null
          total_spent?: number | null
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      invoices: {
        Row: {
          id: string
          issued_at: string | null
          number: number
          order_id: string
          pdf_path: string | null
          total: number
        }
        Insert: {
          id?: string
          issued_at?: string | null
          number?: number
          order_id: string
          pdf_path?: string | null
          total: number
        }
        Update: {
          id?: string
          issued_at?: string | null
          number?: number
          order_id?: string
          pdf_path?: string | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      movements: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          qty: number
          reason: string | null
          store_id: string
          type: string
          user_id: string
          invoice_no: string | null
          supplier_name: string | null
          total_price: number | null
          total_paid: number | null
          debe: number | null
          sale_from_cash: boolean | null
          movement_date: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          qty: number
          reason?: string | null
          store_id: string
          type: string
          user_id: string
          invoice_no?: string | null
          supplier_name?: string | null
          total_price?: number | null
          total_paid?: number | null
          debe?: number | null
          sale_from_cash?: boolean | null
          movement_date?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          qty?: number
          reason?: string | null
          store_id?: string
          type?: string
          user_id?: string
          invoice_no?: string | null
          supplier_name?: string | null
          total_price?: number | null
          total_paid?: number | null
          debe?: number | null
          sale_from_cash?: boolean | null
          movement_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movements_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          name: string
          order_id: string
          price: number
          product_id: string | null
          qty: number
          subtotal: number | null
          tax: number | null
        }
        Insert: {
          id?: string
          name: string
          order_id: string
          price: number
          product_id?: string | null
          qty: number
          subtotal?: number | null
          tax?: number | null
        }
        Update: {
          id?: string
          name?: string
          order_id?: string
          price?: number
          product_id?: string | null
          qty?: number
          subtotal?: number | null
          tax?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          assigned_driver: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          id: string
          payment: Json | null
          status: string | null
          store_id: string
          subtotal: number
          tax: number | null
          total: number
          updated_at: string | null
        }
        Insert: {
          assigned_driver?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          payment?: Json | null
          status?: string | null
          store_id: string
          subtotal: number
          tax?: number | null
          total: number
          updated_at?: string | null
        }
        Update: {
          assigned_driver?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          id?: string
          payment?: Json | null
          status?: string | null
          store_id?: string
          subtotal?: number
          tax?: number | null
          total?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_assigned_driver_fkey"
            columns: ["assigned_driver"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          id: string
          store_id: string
          amount: number
          expense_date: string
          description: string | null
          category: string | null
          created_at: string | null
        }
        Insert: any
        Update: any
        Relationships: []
      }
      inventory_items: {
        Row: {
          id: string
          store_id: string
          name: string
          stock: number
          min_stock: number | null
          is_mixture: boolean
          unit: string | null
          created_at: string | null
        }
        Insert: any
        Update: any
        Relationships: []
      }
      pricing_rules: {
        Row: {
          id: string
          store_id: string
          name: string
          active: boolean
          type: string
          target_type: string
          target_id: string | null
          discount_type: string
          discount_value: number
          start_time: string | null
          end_time: string | null
          days_of_week: number[] | null
          created_at: string
        }
        Insert: any
        Update: any
        Relationships: []
      }
      product_types_config: {
        Row: {
          id: string
          code: string
          label: string
          emoji_icon: string
          color_theme: string
          track_mixture_inventory: boolean
          sales_mode: string
          active: boolean
          created_at: string
        }
        Insert: any
        Update: any
        Relationships: []
      }
      products: {
        Row: {
          active: boolean | null
          category: string | null
          cost: number | null
          created_at: string | null
          description: string | null
          id: string
          images: string[] | null
          is_public: boolean | null
          name: string
          price: number
          recipe: Json | null
          sku: string | null
          store_id: string | null
          type: Database["public"]["Enums"]["product_type"] | null
          variants: Json | null
          margin_target: number | null
          commission_rate: number | null
          supplier_name: string | null
          is_starred: boolean | null
          supplier_id: string | null
        }
        Insert: {
          active?: boolean | null
          category?: string | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_public?: boolean | null
          name: string
          price: number
          recipe?: Json | null
          sku?: string | null
          store_id?: string | null
          type?: Database["public"]["Enums"]["product_type"] | null
          variants?: Json | null
          margin_target?: number | null
          commission_rate?: number | null
          supplier_name?: string | null
          is_starred?: boolean | null
          supplier_id?: string | null
        }
        Update: {
          active?: boolean | null
          category?: string | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_public?: boolean | null
          name?: string
          price?: number
          recipe?: Json | null
          sku?: string | null
          store_id?: string | null
          type?: Database["public"]["Enums"]["product_type"] | null
          variants?: Json | null
          margin_target?: number | null
          commission_rate?: number | null
          supplier_name?: string | null
          is_starred?: boolean | null
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          name: string | null
          phone: string | null
          store_id: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          name?: string | null
          phone?: string | null
          store_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          name?: string | null
          phone?: string | null
          store_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      receipt_templates: {
        Row: {
          created_at: string | null
          id: string
          is_default: boolean | null
          name: string
          store_id: string
          template_data: Json
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          store_id: string
          template_data?: Json
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          store_id?: string
          template_data?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receipt_templates_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          action: string
          id: string
          resource: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          action: string
          id?: string
          resource: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          action?: string
          id?: string
          resource?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      sizes: {
        Row: {
          created_at: string | null
          id: string
          multiplier: number
          name: string
          store_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          multiplier?: number
          name: string
          store_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          multiplier?: number
          name?: string
          store_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sizes_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      sku_acronyms: {
        Row: {
          code: string
          created_at: string | null
          id: string
          store_id: string | null
          type: Database["public"]["Enums"]["product_type"]
        }
        Insert: {
          code: string
          created_at?: string | null
          id?: string
          store_id?: string | null
          type: Database["public"]["Enums"]["product_type"]
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: string
          store_id?: string | null
          type?: Database["public"]["Enums"]["product_type"]
        }
        Relationships: [
          {
            foreignKeyName: "sku_acronyms_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_stock: {
        Row: {
          batch_info: Json | null
          id: string
          min_qty: number | null
          product_id: string
          qty: number | null
          store_id: string
          updated_at: string | null
        }
        Insert: {
          batch_info?: Json | null
          id?: string
          min_qty?: number | null
          product_id: string
          qty?: number | null
          store_id: string
          updated_at?: string | null
        }
        Update: {
          batch_info?: Json | null
          id?: string
          min_qty?: number | null
          product_id?: string
          qty?: number | null
          store_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "store_stock_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_stock_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          address: string | null
          config: Json | null
          created_at: string | null
          currency: string | null
          id: string
          name: string
          subscription_status: string | null
          subscription_end_date: string | null
          tax_rate: number | null
        }
        Insert: {
          address?: string | null
          config?: Json | null
          created_at?: string | null
          currency?: string | null
          id?: string
          name: string
          subscription_status?: string | null
          subscription_end_date?: string | null
          tax_rate?: number | null
        }
        Update: {
          address?: string | null
          config?: Json | null
          created_at?: string | null
          currency?: string | null
          id?: string
          name?: string
          subscription_status?: string | null
          subscription_end_date?: string | null
          tax_rate?: number | null
        }
        Relationships: []
      }
      units: {
        Row: {
          id: string
          name: string
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          created_at?: string | null
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          id: string
          name: string
          phone: string | null
          email: string | null
          address: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          phone?: string | null
          email?: string | null
          address?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          phone?: string | null
          email?: string | null
          address?: string | null
          created_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      machine_tanks: {
        Row: {
          id: string
          store_id: string
          name: string
          current_volume_ml: number
          max_capacity_ml: number
          inventory_item_id: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          current_volume_ml?: number
          max_capacity_ml?: number
          inventory_item_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          current_volume_ml?: number
          max_capacity_ml?: number
          inventory_item_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_tanks_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_tanks_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      vw_tank_percentages: {
        Row: {
          id: string
          store_id: string
          name: string
          current_volume_ml: number
          max_capacity_ml: number
          percentage: number
          updated_at: string | null
          inventory_item_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_tanks_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_tanks_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "manager" | "cashier" | "driver" | "owner" | "store_manager"
      product_type: "granizado" | "topping" | "sachet" | "sweet" | "other" | "combo"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "manager", "cashier", "driver", "owner", "store_manager"],
      product_type: ["granizado", "topping", "sachet", "sweet", "other", "combo"],
    },
  },
} as const
