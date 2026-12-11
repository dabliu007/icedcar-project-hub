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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_access_log: {
        Row: {
          attempts: number
          city: string
          country: string
          first_seen: string
          id: string
          ip: string
          last_seen: string
          outcome: string
          reason: string
          region: string
          user_agent: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          city?: string
          country?: string
          first_seen?: string
          id?: string
          ip: string
          last_seen?: string
          outcome: string
          reason?: string
          region?: string
          user_agent?: string
        }
        Update: {
          attempts?: number
          city?: string
          country?: string
          first_seen?: string
          id?: string
          ip?: string
          last_seen?: string
          outcome?: string
          reason?: string
          region?: string
          user_agent?: string
        }
        Relationships: []
      }
      cooler_preview_leads: {
        Row: {
          car: string
          color: string
          created_at: string
          id: string
          image_path: string
          lead_id: string
          plate: string
          view: string
        }
        ComputedFields: never
        Insert: {
          car: string
          color: string
          created_at?: string
          id?: string
          image_path: string
          lead_id: string
          plate?: string
          view: string
        }
        Update: {
          car?: string
          color?: string
          created_at?: string
          id?: string
          image_path?: string
          lead_id?: string
          plate?: string
          view?: string
        }
        Relationships: []
      }
      store_ad_consent: {
        Row: {
          allowed: boolean
          country: string
          created_at: string
          explicit_choice: boolean
          id: string
          notice_version: string
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed?: boolean
          country?: string
          created_at?: string
          explicit_choice?: boolean
          id?: string
          notice_version: string
          token_hash: string
          updated_at?: string
        }
        Update: {
          allowed?: boolean
          country?: string
          created_at?: string
          explicit_choice?: boolean
          id?: string
          notice_version?: string
          token_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_ad_consent_events: {
        Row: {
          allowed: boolean
          consent_id: string
          country: string
          explicit_choice: boolean
          id: string
          notice: NonNullable<Json>
          notice_version: string
          recorded_at: string
        }
        ComputedFields: never
        Insert: {
          allowed: boolean
          consent_id: string
          country: string
          explicit_choice: boolean
          id?: string
          notice: NonNullable<Json>
          notice_version: string
          recorded_at?: string
        }
        Update: {
          allowed?: boolean
          consent_id?: string
          country?: string
          explicit_choice?: boolean
          id?: string
          notice?: NonNullable<Json>
          notice_version?: string
          recorded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_ad_consent_events_consent_id_fkey"
            columns: ["consent_id"]
            isOneToOne: false
            referencedRelation: "store_ad_consent"
            referencedColumns: ["id"]
          },
        ]
      }
      store_gateway_credentials: {
        Row: {
          encrypted_value: string
          gateway: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          encrypted_value: string
          gateway: string
          updated_at?: string
        }
        Update: {
          encrypted_value?: string
          gateway?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_gateway_settings: {
        Row: {
          id: boolean
          priority: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          priority?: string[]
          updated_at?: string
        }
        Update: {
          id?: boolean
          priority?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      store_meta_deliveries: {
        Row: {
          attempts: number
          error_code: string | null
          event_id: string
          first_attempt_at: string | null
          lease_until: string | null
          order_id: string
          pixel_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          error_code?: string | null
          event_id: string
          first_attempt_at?: string | null
          lease_until?: string | null
          order_id: string
          pixel_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          error_code?: string | null
          event_id?: string
          first_attempt_at?: string | null
          lease_until?: string | null
          order_id?: string
          pixel_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_meta_deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "store_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      store_orders: {
        Row: {
          ad_collection_permission: Json | null
          ad_consent_id: string | null
          ad_conversion_permission: Json | null
          address: NonNullable<Json>
          amount: number
          click_captured_at: string | null
          cpf_hash: string | null
          created_at: string
          customer_cpf: string | null
          customer_name: string
          email: string
          google_conversion_attempts: number
          google_conversion_error: string | null
          google_conversion_next_at: string | null
          google_conversion_results: NonNullable<Json>
          google_conversion_sent_at: string | null
          google_conversion_status: string
          id: string
          items: NonNullable<Json>
          kind: string
          meta_context: Json | null
          order_ref: string
          paid_at: string | null
          phone: string
          pix_code: string | null
          pix_copied_at: string | null
          pix_copy_count: number
          pix_parts_count: number
          provider_status: string
          session_id: string | null
          shipping_status: string
          shipping_updated_at: string | null
          status: string
          tracking: NonNullable<Json>
          tracking_code: string
          tracking_stage: number | null
          tracking_stage_at: string | null
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          ad_collection_permission?: Json | null
          ad_consent_id?: string | null
          ad_conversion_permission?: Json | null
          address?: NonNullable<Json>
          amount: number
          click_captured_at?: string | null
          cpf_hash?: string | null
          created_at?: string
          customer_cpf?: string | null
          customer_name: string
          email: string
          google_conversion_attempts?: number
          google_conversion_error?: string | null
          google_conversion_next_at?: string | null
          google_conversion_results?: NonNullable<Json>
          google_conversion_sent_at?: string | null
          google_conversion_status?: string
          id?: string
          items?: NonNullable<Json>
          kind?: string
          meta_context?: Json | null
          order_ref: string
          paid_at?: string | null
          phone: string
          pix_code?: string | null
          pix_copied_at?: string | null
          pix_copy_count?: number
          pix_parts_count?: number
          provider_status?: string
          session_id?: string | null
          shipping_status?: string
          shipping_updated_at?: string | null
          status?: string
          tracking?: NonNullable<Json>
          tracking_code?: string
          tracking_stage?: number | null
          tracking_stage_at?: string | null
          transaction_id: string
        }
        Update: {
          ad_collection_permission?: Json | null
          ad_consent_id?: string | null
          ad_conversion_permission?: Json | null
          address?: NonNullable<Json>
          amount?: number
          click_captured_at?: string | null
          cpf_hash?: string | null
          created_at?: string
          customer_cpf?: string | null
          customer_name?: string
          email?: string
          google_conversion_attempts?: number
          google_conversion_error?: string | null
          google_conversion_next_at?: string | null
          google_conversion_results?: NonNullable<Json>
          google_conversion_sent_at?: string | null
          google_conversion_status?: string
          id?: string
          items?: NonNullable<Json>
          kind?: string
          meta_context?: Json | null
          order_ref?: string
          paid_at?: string | null
          phone?: string
          pix_code?: string | null
          pix_copied_at?: string | null
          pix_copy_count?: number
          pix_parts_count?: number
          provider_status?: string
          session_id?: string | null
          shipping_status?: string
          shipping_updated_at?: string | null
          status?: string
          tracking?: NonNullable<Json>
          tracking_code?: string
          tracking_stage?: number | null
          tracking_stage_at?: string | null
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_orders_ad_consent_id_fkey"
            columns: ["ad_consent_id"]
            isOneToOne: false
            referencedRelation: "store_ad_consent"
            referencedColumns: ["id"]
          },
        ]
      }
      store_payment_credentials: {
        Row: {
          created_at: string
          encrypted_value: string
          gateway: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_value: string
          gateway: string
          transaction_id: string
        }
        Update: {
          created_at?: string
          encrypted_value?: string
          gateway?: string
          transaction_id?: string
        }
        Relationships: []
      }
      store_pix_parts: {
        Row: {
          amount_cents: number
          external_ref: string
          paid_at: string | null
          parent_transaction_id: string
          part_count: number
          part_index: number
          pix_code: string
          provider_status: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          external_ref: string
          paid_at?: string | null
          parent_transaction_id: string
          part_count: number
          part_index: number
          pix_code: string
          provider_status?: string
          transaction_id: string
        }
        Update: {
          amount_cents?: number
          external_ref?: string
          paid_at?: string | null
          parent_transaction_id?: string
          part_count?: number
          part_index?: number
          pix_code?: string
          provider_status?: string
          transaction_id?: string
        }
        Relationships: []
      }
      store_pricing_settings: {
        Row: {
          exit_price: number
          facebook_price: number | null
          google_price: number | null
          id: boolean
          payment_beneficiary: string
          price: number
          tiktok_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          exit_price?: number
          facebook_price?: number | null
          google_price?: number | null
          id?: boolean
          payment_beneficiary?: string
          price?: number
          tiktok_price?: number | null
          updated_at?: string
        }
        Update: {
          exit_price?: number
          facebook_price?: number | null
          google_price?: number | null
          id?: boolean
          payment_beneficiary?: string
          price?: number
          tiktok_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      store_product_content: {
        Row: {
          description: string
          images: NonNullable<Json>
          slug: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          images?: NonNullable<Json>
          slug: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Update: {
          description?: string
          images?: NonNullable<Json>
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_receipts: {
        Row: {
          contact: string
          created_at: string
          customer_name: string
          file_path: string
          file_type: string
          id: string
          order_ref: string
          status: string
        }
        ComputedFields: never
        Insert: {
          contact?: string
          created_at?: string
          customer_name?: string
          file_path: string
          file_type?: string
          id?: string
          order_ref: string
          status?: string
        }
        Update: {
          contact?: string
          created_at?: string
          customer_name?: string
          file_path?: string
          file_type?: string
          id?: string
          order_ref?: string
          status?: string
        }
        Relationships: []
      }
      store_recovery_profiles: {
        Row: {
          cart: NonNullable<Json>
          consent: boolean
          consent_at: string | null
          consent_version: string
          customer_name: string
          email: string
          expires_at: string
          id: string
          phone: string
          pix: Json | null
          session_id: string
          shipping_id: string | null
          state: string
          sync_error: string | null
          synced_at: string | null
          synced_fingerprint: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cart?: NonNullable<Json>
          consent?: boolean
          consent_at?: string | null
          consent_version?: string
          customer_name: string
          email: string
          expires_at?: string
          id?: string
          phone: string
          pix?: Json | null
          session_id: string
          shipping_id?: string | null
          state?: string
          sync_error?: string | null
          synced_at?: string | null
          synced_fingerprint?: string | null
          token?: string
          updated_at?: string
        }
        Update: {
          cart?: NonNullable<Json>
          consent?: boolean
          consent_at?: string | null
          consent_version?: string
          customer_name?: string
          email?: string
          expires_at?: string
          id?: string
          phone?: string
          pix?: Json | null
          session_id?: string
          shipping_id?: string | null
          state?: string
          sync_error?: string | null
          synced_at?: string | null
          synced_fingerprint?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_sessions: {
        Row: {
          cart: NonNullable<Json>
          cart_total: number
          checkout_step: number
          city: string
          country: string
          created_at: string
          customer_name: string
          device: string
          email: string
          id: string
          is_visible: boolean
          journey: NonNullable<Json>
          last_seen: string
          page: string
          phone: string
          presence_event_at: number
          tracking: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cart?: NonNullable<Json>
          cart_total?: number
          checkout_step?: number
          city?: string
          country?: string
          created_at?: string
          customer_name?: string
          device?: string
          email?: string
          id: string
          is_visible?: boolean
          journey?: NonNullable<Json>
          last_seen?: string
          page?: string
          phone?: string
          presence_event_at?: number
          tracking?: NonNullable<Json>
        }
        Update: {
          cart?: NonNullable<Json>
          cart_total?: number
          checkout_step?: number
          city?: string
          country?: string
          created_at?: string
          customer_name?: string
          device?: string
          email?: string
          id?: string
          is_visible?: boolean
          journey?: NonNullable<Json>
          last_seen?: string
          page?: string
          phone?: string
          presence_event_at?: number
          tracking?: NonNullable<Json>
        }
        Relationships: []
      }
      store_venuspay_events: {
        Row: {
          amount: number
          event: string
          occurred_at: string
          processed_at: string
          status: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          event: string
          occurred_at: string
          processed_at?: string
          status: string
          transaction_id: string
        }
        Update: {
          amount?: number
          event?: string
          occurred_at?: string
          processed_at?: string
          status?: string
          transaction_id?: string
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
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_visit_flow: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      apply_venuspay_event: {
        Args: {
          p_amount: number
          p_event: string
          p_occurred_at: string
          p_status: string
          p_transaction_id: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      record_admin_access: {
        Args: {
          p_city: string
          p_country: string
          p_ip: string
          p_outcome: string
          p_reason: string
          p_region: string
          p_ua: string
        }
        Returns: undefined
      }
      record_masterfy_pix_part: {
        Args: { p_paid_at?: string; p_status: string; p_transaction_id: string }
        Returns: string
      }
      record_store_ad_choice: {
        Args: {
          p_allowed: boolean
          p_country: string
          p_explicit: boolean
          p_hash: string
          p_notice: Json
          p_version: string
        }
        Returns: {
          allowed: boolean
          country: string
          created_at: string
          explicit_choice: boolean
          id: string
          notice_version: string
          token_hash: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "store_ad_consent"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
