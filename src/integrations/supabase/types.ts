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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cash_turns: {
        Row: {
          cashier_id: string
          closed_at: string | null
          closing_amount: number | null
          created_at: string | null
          id: string
          notes: string | null
          opened_at: string
          opening_amount: number
          status: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          cashier_id: string
          closed_at?: string | null
          closing_amount?: number | null
          created_at?: string | null
          id?: string
          notes?: string | null
          opened_at?: string
          opening_amount?: number
          status?: string
          store_id: string
        }
        Update: {
          cashier_id?: string
          closed_at?: string | null
          closing_amount?: number | null
          created_at?: string | null
          id?: string
          notes?: string | null
          opened_at?: string
          opening_amount?: number
          status?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_turns_cashier_id_fkey"
            columns: ["cashier_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_turns_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          alert_threshold: number | null
          allow_toppings: boolean | null
          color_hex: string | null
          color_theme: string | null
          created_at: string | null
          description: string | null
          emoji_icon: string | null
          id: string
          image_url: string | null
          inventory_unit: string | null
          is_active: boolean | null
          name: string
          requires_recipe: boolean | null
          sales_mode: string | null
          sort_order: number | null
          store_id: string | null
          tax_rate: number | null
          track_mixture_inventory: boolean | null
        }
        ComputedFields: never
        Insert: {
          alert_threshold?: number | null
          allow_toppings?: boolean | null
          color_hex?: string | null
          color_theme?: string | null
          created_at?: string | null
          description?: string | null
          emoji_icon?: string | null
          id?: string
          image_url?: string | null
          inventory_unit?: string | null
          is_active?: boolean | null
          name: string
          requires_recipe?: boolean | null
          sales_mode?: string | null
          sort_order?: number | null
          store_id?: string | null
          tax_rate?: number | null
          track_mixture_inventory?: boolean | null
        }
        Update: {
          alert_threshold?: number | null
          allow_toppings?: boolean | null
          color_hex?: string | null
          color_theme?: string | null
          created_at?: string | null
          description?: string | null
          emoji_icon?: string | null
          id?: string
          image_url?: string | null
          inventory_unit?: string | null
          is_active?: boolean | null
          name?: string
          requires_recipe?: boolean | null
          sales_mode?: string | null
          sort_order?: number | null
          store_id?: string | null
          tax_rate?: number | null
          track_mixture_inventory?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_secrets: {
        Row: {
          api_key: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          store_id: string
          updated_at?: string
        }
        Update: {
          api_key?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_secrets_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: true
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_settings: {
        Row: {
          api_key_hint: string | null
          enabled: boolean
          max_tokens: number
          model: string
          store_id: string
          system_prompt: string
          temperature: number
          updated_at: string
          updated_by: string | null
          welcome_message: string
        }
        ComputedFields: never
        Insert: {
          api_key_hint?: string | null
          enabled?: boolean
          max_tokens?: number
          model?: string
          store_id: string
          system_prompt?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
          welcome_message?: string
        }
        Update: {
          api_key_hint?: string | null
          enabled?: boolean
          max_tokens?: number
          model?: string
          store_id?: string
          system_prompt?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
          welcome_message?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_settings_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: true
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          addresses: Json | null
          consent_habeas_data: boolean | null
          created_at: string | null
          document_id: string | null
          email: string | null
          id: string
          last_order_at: string | null
          name: string | null
          phone: string | null
          profile_id: string | null
          total_spent: number | null
        }
        ComputedFields: never
        Insert: {
          addresses?: Json | null
          consent_habeas_data?: boolean | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          phone?: string | null
          profile_id?: string | null
          total_spent?: number | null
        }
        Update: {
          addresses?: Json | null
          consent_habeas_data?: boolean | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          phone?: string | null
          profile_id?: string | null
          total_spent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string | null
          created_by: string | null
          description: string | null
          expense_date: string
          id: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_date?: string
          id?: string
          store_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_date?: string
          id?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          cost_per_unit: number | null
          created_at: string | null
          id: string
          is_mixture: boolean | null
          min_stock: number | null
          name: string
          sku: string | null
          stock: number
          store_id: string
          supplier_id: string | null
          unit: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          cost_per_unit?: number | null
          created_at?: string | null
          id?: string
          is_mixture?: boolean | null
          min_stock?: number | null
          name: string
          sku?: string | null
          stock?: number
          store_id: string
          supplier_id?: string | null
          unit?: string
          updated_at?: string | null
        }
        Update: {
          cost_per_unit?: number | null
          created_at?: string | null
          id?: string
          is_mixture?: boolean | null
          min_stock?: number | null
          name?: string
          sku?: string | null
          stock?: number
          store_id?: string
          supplier_id?: string | null
          unit?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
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
        ComputedFields: never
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
      login_attempts: {
        Row: {
          attempt_time: string | null
          created_at: string | null
          email: string
          id: string
          ip_address: string | null
          successful: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempt_time?: string | null
          created_at?: string | null
          email: string
          id?: string
          ip_address?: string | null
          successful?: boolean | null
        }
        Update: {
          attempt_time?: string | null
          created_at?: string | null
          email?: string
          id?: string
          ip_address?: string | null
          successful?: boolean | null
        }
        Relationships: []
      }
      machine_tanks: {
        Row: {
          created_at: string | null
          current_volume_ml: number
          id: string
          inventory_item_id: string | null
          max_capacity_ml: number
          name: string
          store_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_volume_ml?: number
          id?: string
          inventory_item_id?: string | null
          max_capacity_ml?: number
          name: string
          store_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_volume_ml?: number
          id?: string
          inventory_item_id?: string | null
          max_capacity_ml?: number
          name?: string
          store_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_tanks_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_tanks_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      mix_preparations: {
        Row: {
          created_at: string | null
          created_by: string | null
          expected_cups: number
          id: string
          inventory_item_id: string
          liters: number
          ml_converted: number
          notes: string | null
          store_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          expected_cups: number
          id?: string
          inventory_item_id: string
          liters: number
          ml_converted: number
          notes?: string | null
          store_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          expected_cups?: number
          id?: string
          inventory_item_id?: string
          liters?: number
          ml_converted?: number
          notes?: string | null
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mix_preparations_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      movements: {
        Row: {
          created_at: string | null
          debe: number | null
          id: string
          invoice_no: string | null
          movement_date: string | null
          product_id: string
          qty: number
          reason: string | null
          sale_from_cash: boolean | null
          store_id: string
          supplier_name: string | null
          total_paid: number | null
          total_price: number | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          debe?: number | null
          id?: string
          invoice_no?: string | null
          movement_date?: string | null
          product_id: string
          qty: number
          reason?: string | null
          sale_from_cash?: boolean | null
          store_id: string
          supplier_name?: string | null
          total_paid?: number | null
          total_price?: number | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          debe?: number | null
          id?: string
          invoice_no?: string | null
          movement_date?: string | null
          product_id?: string
          qty?: number
          reason?: string | null
          sale_from_cash?: boolean | null
          store_id?: string
          supplier_name?: string | null
          total_paid?: number | null
          total_price?: number | null
          type?: string
          user_id?: string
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
            foreignKeyName: "movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_menu"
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
      notification_settings: {
        Row: {
          allowed_roles: NonNullable<Json>
          created_at: string | null
          id: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          store_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          allowed_roles?: NonNullable<Json>
          created_at?: string | null
          id?: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          store_id: string
          updated_at?: string | null
        }
        Update: {
          allowed_roles?: NonNullable<Json>
          created_at?: string | null
          id?: string
          notification_type?: Database["public"]["Enums"]["notification_type"]
          store_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_settings_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          priority: Database["public"]["Enums"]["notification_priority"] | null
          store_id: string
          title: string
          type: Database["public"]["Enums"]["notification_type"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          store_id: string
          title: string
          type?: Database["public"]["Enums"]["notification_type"] | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          priority?: Database["public"]["Enums"]["notification_priority"] | null
          store_id?: string
          title?: string
          type?: Database["public"]["Enums"]["notification_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      order_deliveries: {
        Row: {
          delivered_at: string
          delivered_by: string
          order_id: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string
          delivered_by?: string
          order_id: string
          store_id: string
        }
        Update: {
          delivered_at?: string
          delivered_by?: string
          order_id?: string
          store_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          name: string
          order_id: string
          price: number
          product_id: string | null
          qty: number
          size: string | null
          size_multiplier: number | null
          subtotal: number | null
          tax: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          order_id: string
          price: number
          product_id?: string | null
          qty: number
          size?: string | null
          size_multiplier?: number | null
          subtotal?: never
          tax?: number | null
        }
        Update: {
          id?: string
          name?: string
          order_id?: string
          price?: number
          product_id?: string | null
          qty?: number
          size?: string | null
          size_multiplier?: number | null
          subtotal?: never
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
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_menu"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          assigned_driver: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string | null
          created_by: string | null
          customer_id: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_phone: string | null
          id: string
          idempotency_key: string | null
          order_type: string | null
          payment: Json | null
          status: string | null
          store_id: string
          subtotal: number
          tax: number | null
          tip_amount: number | null
          total: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_driver?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_phone?: string | null
          id?: string
          idempotency_key?: string | null
          order_type?: string | null
          payment?: Json | null
          status?: string | null
          store_id: string
          subtotal: number
          tax?: number | null
          tip_amount?: number | null
          total: number
          updated_at?: string | null
        }
        Update: {
          assigned_driver?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_phone?: string | null
          id?: string
          idempotency_key?: string | null
          order_type?: string | null
          payment?: Json | null
          status?: string | null
          store_id?: string
          subtotal?: number
          tax?: number | null
          tip_amount?: number | null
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
            foreignKeyName: "orders_cancelled_by_fkey"
            columns: ["cancelled_by"]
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
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "vw_customer_loyalty"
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
      pricing_rules: {
        Row: {
          active: boolean | null
          created_at: string | null
          days_of_week: number[] | null
          description: string | null
          discount_type: string
          discount_value: number
          end_time: string | null
          id: string
          name: string
          start_time: string | null
          store_id: string
          target_id: string | null
          target_type: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          created_at?: string | null
          days_of_week?: number[] | null
          description?: string | null
          discount_type: string
          discount_value: number
          end_time?: string | null
          id?: string
          name: string
          start_time?: string | null
          store_id: string
          target_id?: string | null
          target_type: string
          type: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          created_at?: string | null
          days_of_week?: number[] | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          end_time?: string | null
          id?: string
          name?: string
          start_time?: string | null
          store_id?: string
          target_id?: string | null
          target_type?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_rules_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_types_config: {
        Row: {
          active: boolean
          alert_threshold: number
          allow_toppings: boolean
          code: string
          color_theme: string | null
          created_at: string | null
          emoji_icon: string | null
          inventory_unit: string
          label: string
          requires_recipe: boolean
          sales_mode: string
          store_id: string | null
          tax_rate: number
          track_mixture_inventory: boolean
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          alert_threshold?: number
          allow_toppings?: boolean
          code: string
          color_theme?: string | null
          created_at?: string | null
          emoji_icon?: string | null
          inventory_unit?: string
          label: string
          requires_recipe?: boolean
          sales_mode?: string
          store_id?: string | null
          tax_rate?: number
          track_mixture_inventory?: boolean
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          alert_threshold?: number
          allow_toppings?: boolean
          code?: string
          color_theme?: string | null
          created_at?: string | null
          emoji_icon?: string | null
          inventory_unit?: string
          label?: string
          requires_recipe?: boolean
          sales_mode?: string
          store_id?: string | null
          tax_rate?: number
          track_mixture_inventory?: boolean
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_types_config_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean | null
          base_volume: number | null
          category: string | null
          category_id: string | null
          commission_rate: number | null
          cost: number | null
          created_at: string | null
          description: string | null
          id: string
          images: string[] | null
          is_public: boolean | null
          is_starred: boolean | null
          margin_target: number | null
          name: string
          price: number
          recipe: Json | null
          sku: string | null
          store_id: string | null
          supplier_id: string | null
          supplier_name: string | null
          type: Database["public"]["Enums"]["product_type"]
          unit_measure: string | null
          variants: Json | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          base_volume?: number | null
          category?: string | null
          category_id?: string | null
          commission_rate?: number | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_public?: boolean | null
          is_starred?: boolean | null
          margin_target?: number | null
          name: string
          price: number
          recipe?: Json | null
          sku?: string | null
          store_id?: string | null
          supplier_id?: string | null
          supplier_name?: string | null
          type?: Database["public"]["Enums"]["product_type"]
          unit_measure?: string | null
          variants?: Json | null
        }
        Update: {
          active?: boolean | null
          base_volume?: number | null
          category?: string | null
          category_id?: string | null
          commission_rate?: number | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_public?: boolean | null
          is_starred?: boolean | null
          margin_target?: number | null
          name?: string
          price?: number
          recipe?: Json | null
          sku?: string | null
          store_id?: string | null
          supplier_id?: string | null
          supplier_name?: string | null
          type?: Database["public"]["Enums"]["product_type"]
          unit_measure?: string | null
          variants?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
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
          },
        ]
      }
      profiles: {
        Row: {
          consent_habeas_data: boolean | null
          created_at: string | null
          document_id: string | null
          email: string | null
          full_name: string | null
          id: string
          is_superadmin: boolean | null
          name: string | null
          phone: string | null
          store_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_habeas_data?: boolean | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_superadmin?: boolean | null
          name?: string | null
          phone?: string | null
          store_id?: string | null
        }
        Update: {
          consent_habeas_data?: boolean | null
          created_at?: string | null
          document_id?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_superadmin?: boolean | null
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
          template_data: NonNullable<Json>
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          store_id: string
          template_data?: NonNullable<Json>
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          store_id?: string
          template_data?: NonNullable<Json>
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
      recipes: {
        Row: {
          created_at: string | null
          id: string
          inventory_item_id: string
          product_id: string
          quantity_required: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          inventory_item_id: string
          product_id: string
          quantity_required: number
        }
        Update: {
          created_at?: string | null
          id?: string
          inventory_item_id?: string
          product_id?: string
          quantity_required?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipes_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_menu"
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
        ComputedFields: never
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
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_system: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
        }
        Relationships: []
      }
      schema_migrations: {
        Row: {
          applied_at: string | null
          checksum: string | null
          filename: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          checksum?: string | null
          filename?: string | null
          version: string
        }
        Update: {
          applied_at?: string | null
          checksum?: string | null
          filename?: string | null
          version?: string
        }
        Relationships: []
      }
      sizes: {
        Row: {
          capacity_unit: string
          capacity_value: number
          created_at: string | null
          id: string
          is_active: boolean | null
          multiplier: number
          name: string
          store_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          capacity_unit?: string
          capacity_value?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          multiplier?: number
          name: string
          store_id?: string | null
          updated_at?: string | null
        }
        Update: {
          capacity_unit?: string
          capacity_value?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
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
        ComputedFields: never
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
        ComputedFields: never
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
            foreignKeyName: "store_stock_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "public_menu"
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
          subscription_end_date: string | null
          subscription_status: string | null
          tax_rate: number | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          config?: Json | null
          created_at?: string | null
          currency?: string | null
          id?: string
          name: string
          subscription_end_date?: string | null
          subscription_status?: string | null
          tax_rate?: number | null
        }
        Update: {
          address?: string | null
          config?: Json | null
          created_at?: string | null
          currency?: string | null
          id?: string
          name?: string
          subscription_end_date?: string | null
          subscription_status?: string | null
          tax_rate?: number | null
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          address: string | null
          commercial_name: string | null
          contact_name: string | null
          created_at: string | null
          email: string | null
          id: string
          name: string
          nit_doc: string | null
          notes: string | null
          phone: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          commercial_name?: string | null
          contact_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          name: string
          nit_doc?: string | null
          notes?: string | null
          phone?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          commercial_name?: string | null
          contact_name?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          name?: string
          nit_doc?: string | null
          notes?: string | null
          phone?: string | null
          website?: string | null
        }
        Relationships: []
      }
      units: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      workflow_versions: {
        Row: {
          created_at: string
          definition: NonNullable<Json>
          id: number
          workflow_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          definition: NonNullable<Json>
          id?: never
          workflow_id: number
        }
        Update: {
          created_at?: string
          definition?: NonNullable<Json>
          id?: never
          workflow_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "workflow_versions_workflow_id_fkey"
            columns: ["workflow_id"]
            isOneToOne: false
            referencedRelation: "workflows"
            referencedColumns: ["id"]
          },
        ]
      }
      workflows: {
        Row: {
          created_at: string
          definition: NonNullable<Json>
          id: number
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          definition: NonNullable<Json>
          id?: never
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          definition?: NonNullable<Json>
          id?: never
          name?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_menu: {
        Row: {
          category: string | null
          category_id: string | null
          description: string | null
          id: string | null
          images: string[] | null
          name: string | null
          price: number | null
          store_id: string | null
          type: Database["public"]["Enums"]["product_type"] | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          category_id?: string | null
          description?: string | null
          id?: string | null
          images?: string[] | null
          name?: string | null
          price?: number | null
          store_id?: string | null
          type?: Database["public"]["Enums"]["product_type"] | null
        }
        Update: {
          category?: string | null
          category_id?: string | null
          description?: string | null
          id?: string | null
          images?: string[] | null
          name?: string | null
          price?: number | null
          store_id?: string | null
          type?: Database["public"]["Enums"]["product_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_customer_loyalty: {
        Row: {
          category: string | null
          email: string | null
          id: string | null
          last_purchase: string | null
          name: string | null
          phone: string | null
          purchase_count: number | null
          store_id: string | null
          total_spent: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      vw_tank_percentages: {
        Row: {
          current_volume_ml: number | null
          id: string | null
          inventory_item_id: string | null
          max_capacity_ml: number | null
          name: string | null
          percentage: number | null
          store_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          current_volume_ml?: number | null
          id?: string | null
          inventory_item_id?: string | null
          max_capacity_ml?: number | null
          name?: string | null
          percentage?: never
          store_id?: string | null
          updated_at?: string | null
        }
        Update: {
          current_volume_ml?: number | null
          id?: string | null
          inventory_item_id?: string | null
          max_capacity_ml?: number | null
          name?: string | null
          percentage?: never
          store_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "machine_tanks_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "machine_tanks_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      assert_staff_caller: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_increase_stock: { Args: Record<PropertyKey, never>; Returns: boolean }
      cancel_sale_with_stock_restore: {
        Args: { p_order_id: string; p_reason: string }
        Returns: undefined
      }
      clear_login_attempts: { Args: { user_email: string }; Returns: undefined }
      complete_mobile_order: { Args: { p_order_id: string }; Returns: Json }
      create_mobile_order: {
        Args: { p_idempotency_key: string; p_items: Json; p_store_id: string }
        Returns: Json
      }
      exec_sql: { Args: { sql_query: string }; Returns: Json }
      get_digital_menu: { Args: { p_store_id: string }; Returns: Json }
      get_lockout_remaining_time: {
        Args: { user_email: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_inventory_stock: {
        Args: { p_amount: number; p_item_id: string; p_store_id: string }
        Returns: undefined
      }
      increment_inventory_stock_unchecked: {
        Args: { p_amount: number; p_item_id: string; p_store_id: string }
        Returns: undefined
      }
      initialize_store_tanks: { Args: { p_store_id: string }; Returns: number }
      is_account_locked: { Args: { user_email: string }; Returns: boolean }
      process_sale: { Args: { sale_data: Json }; Returns: string }
      process_sale_lock_idempotency_key: {
        Args: { sale_data: Json }
        Returns: undefined
      }
      process_sale_unchecked: { Args: { sale_data: Json }; Returns: string }
      process_sale_with_stock: {
        Args: {
          p_items: Json
          p_payment: Json
          p_store_id: string
          p_subtotal: number
          p_tax: number
          p_total: number
          p_user_id: string
        }
        Returns: string
      }
      process_sale_with_stock_unchecked: {
        Args: {
          p_items: Json
          p_payment: Json
          p_store_id: string
          p_subtotal: number
          p_tax: number
          p_total: number
          p_user_id: string
        }
        Returns: string
      }
      record_login_attempt: {
        Args: { user_email: string; user_ip?: string; was_successful?: boolean }
        Returns: undefined
      }
      rls_can_access_store: { Args: { p_store_id: string }; Returns: boolean }
      rls_can_manage_store: { Args: { p_store_id: string }; Returns: boolean }
      rls_has_any_role: { Args: { p_roles: string[] }; Returns: boolean }
      rls_is_privileged: { Args: Record<PropertyKey, never>; Returns: boolean }
      rls_is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      rls_is_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean }
      rls_user_in_my_store: { Args: { p_user_id: string }; Returns: boolean }
      set_chatbot_api_key: {
        Args: { p_api_key: string; p_store_id: string }
        Returns: undefined
      }
      update_order_with_stock: {
        Args: { order_update_data: Json }
        Returns: string
      }
      upsert_my_customer: {
        Args: {
          p_consent_habeas_data: boolean
          p_name: string
          p_phone: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "manager" | "cashier" | "driver"
      notification_priority: "low" | "medium" | "high" | "urgent"
      notification_type: "inventory_low" | "system_event" | "order_event"
      product_type: "granizado" | "topping" | "sachet" | "sweet" | "combo"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "manager", "cashier", "driver"],
      notification_priority: ["low", "medium", "high", "urgent"],
      notification_type: ["inventory_low", "system_event", "order_event"],
      product_type: ["granizado", "topping", "sachet", "sweet", "combo"],
    },
  },
} as const
