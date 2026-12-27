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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string
          created_at: string
          id: string
          is_default: boolean | null
          label: string
          lat: number | null
          lng: number | null
          postal_code: string
          street: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          label?: string
          lat?: number | null
          lng?: number | null
          postal_code: string
          street: string
          user_id: string
        }
        Update: {
          city?: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          label?: string
          lat?: number | null
          lng?: number | null
          postal_code?: string
          street?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_id: string | null
          target_table: string | null
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table?: string | null
          target_user_id?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_id?: string | null
          target_table?: string | null
          target_user_id?: string | null
        }
        Relationships: []
      }
      applications: {
        Row: {
          chef_notes: string | null
          cover_note: string | null
          created_at: string
          extra_id: string
          id: string
          job_id: string
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chef_notes?: string | null
          cover_note?: string | null
          created_at?: string
          extra_id: string
          id?: string
          job_id: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          chef_notes?: string | null
          cover_note?: string | null
          created_at?: string
          extra_id?: string
          id?: string
          job_id?: string
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          address_id: string | null
          address_text: string | null
          admin_notes: string | null
          amount: number | null
          cancel_reason: string | null
          cancelled_by: string | null
          chef_id: string
          chef_notes: string | null
          chef_payout: number | null
          client_id: string
          client_notes: string | null
          commission: number | null
          created_at: string
          dietary_requirements: string | null
          event_date: string
          event_time: string | null
          guests: number
          id: string
          menu_id: string | null
          menu_notes: string | null
          occasion: string | null
          payment_authorized_at: string | null
          payment_captured_at: string | null
          payment_refunded_at: string | null
          status: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_id?: string | null
          address_text?: string | null
          admin_notes?: string | null
          amount?: number | null
          cancel_reason?: string | null
          cancelled_by?: string | null
          chef_id: string
          chef_notes?: string | null
          chef_payout?: number | null
          client_id: string
          client_notes?: string | null
          commission?: number | null
          created_at?: string
          dietary_requirements?: string | null
          event_date: string
          event_time?: string | null
          guests?: number
          id?: string
          menu_id?: string | null
          menu_notes?: string | null
          occasion?: string | null
          payment_authorized_at?: string | null
          payment_captured_at?: string | null
          payment_refunded_at?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Update: {
          address_id?: string | null
          address_text?: string | null
          admin_notes?: string | null
          amount?: number | null
          cancel_reason?: string | null
          cancelled_by?: string | null
          chef_id?: string
          chef_notes?: string | null
          chef_payout?: number | null
          client_id?: string
          client_notes?: string | null
          commission?: number | null
          created_at?: string
          dietary_requirements?: string | null
          event_date?: string
          event_time?: string | null
          guests?: number
          id?: string
          menu_id?: string | null
          menu_notes?: string | null
          occasion?: string | null
          payment_authorized_at?: string | null
          payment_captured_at?: string | null
          payment_refunded_at?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
        ]
      }
      chef_availability: {
        Row: {
          available: boolean
          chef_id: string
          created_at: string
          date: string
          id: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          chef_id: string
          created_at?: string
          date: string
          id?: string
        }
        Update: {
          available?: boolean
          chef_id?: string
          created_at?: string
          date?: string
          id?: string
        }
        Relationships: []
      }
      chef_menus: {
        Row: {
          category: Database["public"]["Enums"]["menu_category"]
          chef_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          photo_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["menu_category"]
          chef_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          photo_url?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["menu_category"]
          chef_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          photo_url?: string | null
        }
        Relationships: []
      }
      chef_profiles: {
        Row: {
          created_at: string
          cuisine_types: string[] | null
          dietary_options: string[]
          event_types: string[]
          extra_services: string[]
          id: string
          location: string | null
          price_from: number | null
          service_types: string[]
          specialty: string | null
          stripe_account_id: string | null
          tagline: string | null
          training: string | null
          travel_radius_km: number | null
          updated_at: string
          user_id: string
          verified_at: string | null
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuisine_types?: string[] | null
          dietary_options?: string[]
          event_types?: string[]
          extra_services?: string[]
          id?: string
          location?: string | null
          price_from?: number | null
          service_types?: string[]
          specialty?: string | null
          stripe_account_id?: string | null
          tagline?: string | null
          training?: string | null
          travel_radius_km?: number | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
          years_experience?: number | null
        }
        Update: {
          created_at?: string
          cuisine_types?: string[] | null
          dietary_options?: string[]
          event_types?: string[]
          extra_services?: string[]
          id?: string
          location?: string | null
          price_from?: number | null
          service_types?: string[]
          specialty?: string | null
          stripe_account_id?: string | null
          tagline?: string | null
          training?: string | null
          travel_radius_km?: number | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          years_experience?: number | null
        }
        Relationships: []
      }
      documents: {
        Row: {
          admin_notes: string | null
          created_at: string
          file_url: string
          id: string
          status: Database["public"]["Enums"]["document_status"]
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          file_url: string
          id?: string
          status?: Database["public"]["Enums"]["document_status"]
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          file_url?: string
          id?: string
          status?: Database["public"]["Enums"]["document_status"]
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      extra_gallery: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          photo_url: string
          position: number
          storage_path: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          photo_url: string
          position?: number
          storage_path?: string | null
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          photo_url?: string
          position?: number
          storage_path?: string | null
          user_id?: string
        }
        Relationships: []
      }
      extra_profiles: {
        Row: {
          created_at: string
          cv_url: string | null
          experience_level: string | null
          hourly_rate: number | null
          id: string
          skills: string[] | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cv_url?: string | null
          experience_level?: string | null
          hourly_rate?: number | null
          id?: string
          skills?: string[] | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          cv_url?: string | null
          experience_level?: string | null
          hourly_rate?: number | null
          id?: string
          skills?: string[] | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      job_postings: {
        Row: {
          chef_id: string
          created_at: string
          description: string | null
          duration_hours: number
          event_date: string
          filled_spots: number
          id: string
          location: string | null
          pay_rate: number
          requirements: string | null
          role: string
          spots: number
          start_time: string | null
          status: Database["public"]["Enums"]["job_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chef_id: string
          created_at?: string
          description?: string | null
          duration_hours?: number
          event_date: string
          filled_spots?: number
          id?: string
          location?: string | null
          pay_rate: number
          requirements?: string | null
          role?: string
          spots?: number
          start_time?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          title: string
          updated_at?: string
        }
        Update: {
          chef_id?: string
          created_at?: string
          description?: string | null
          duration_hours?: number
          event_date?: string
          filled_spots?: number
          id?: string
          location?: string | null
          pay_rate?: number
          requirements?: string | null
          role?: string
          spots?: number
          start_time?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_item_photos: {
        Row: {
          created_at: string
          id: string
          item_id: string
          photo_url: string
          position: number
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          photo_url: string
          position?: number
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          photo_url?: string
          position?: number
          storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "menu_item_photos_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          category: Database["public"]["Enums"]["menu_category"]
          created_at: string
          description: string | null
          id: string
          menu_id: string
          name: string
          photo_url: string | null
          position: number
        }
        ComputedFields: never
        Insert: {
          category?: Database["public"]["Enums"]["menu_category"]
          created_at?: string
          description?: string | null
          id?: string
          menu_id: string
          name: string
          photo_url?: string | null
          position?: number
        }
        Update: {
          category?: Database["public"]["Enums"]["menu_category"]
          created_at?: string
          description?: string | null
          id?: string
          menu_id?: string
          name?: string
          photo_url?: string | null
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
        ]
      }
      menus: {
        Row: {
          chef_id: string
          cover_photo_url: string | null
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          max_guests: number | null
          min_guests: number | null
          price_per_person: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chef_id: string
          cover_photo_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          max_guests?: number | null
          min_guests?: number | null
          price_per_person?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          chef_id?: string
          cover_photo_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          max_guests?: number | null
          min_guests?: number | null
          price_per_person?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          booking_id: string | null
          content: string
          created_at: string
          id: string
          job_id: string | null
          read: boolean
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          content: string
          created_at?: string
          id?: string
          job_id?: string | null
          read?: boolean
          receiver_id: string
          sender_id: string
        }
        Update: {
          booking_id?: string | null
          content?: string
          created_at?: string
          id?: string
          job_id?: string | null
          read?: boolean
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          content: string | null
          created_at: string
          id: string
          link: string | null
          metadata: Json | null
          read: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          link?: string | null
          metadata?: Json | null
          read?: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          link?: string | null
          metadata?: Json | null
          read?: boolean
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          full_name: string | null
          id: string
          location: string | null
          phone: string | null
          updated_at: string
          user_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          location?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
          verified?: boolean
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          location?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
          verified?: boolean
        }
        Relationships: []
      }
      project_requests: {
        Row: {
          allergies: string | null
          budget_indicatif: number | null
          consentement: boolean
          created_at: string
          date_souhaitee: string | null
          details: NonNullable<Json>
          email: string
          entreprise: string | null
          id: string
          message: string | null
          nom: string
          nombre_convives: number | null
          notes_admin: string | null
          occasion: string
          statut: Database["public"]["Enums"]["project_request_status"]
          telephone: string | null
          type_demande: string
          ville_ou_code_postal: string | null
        }
        ComputedFields: never
        Insert: {
          allergies?: string | null
          budget_indicatif?: number | null
          consentement?: boolean
          created_at?: string
          date_souhaitee?: string | null
          details?: NonNullable<Json>
          email: string
          entreprise?: string | null
          id?: string
          message?: string | null
          nom: string
          nombre_convives?: number | null
          notes_admin?: string | null
          occasion: string
          statut?: Database["public"]["Enums"]["project_request_status"]
          telephone?: string | null
          type_demande?: string
          ville_ou_code_postal?: string | null
        }
        Update: {
          allergies?: string | null
          budget_indicatif?: number | null
          consentement?: boolean
          created_at?: string
          date_souhaitee?: string | null
          details?: NonNullable<Json>
          email?: string
          entreprise?: string | null
          id?: string
          message?: string | null
          nom?: string
          nombre_convives?: number | null
          notes_admin?: string | null
          occasion?: string
          statut?: Database["public"]["Enums"]["project_request_status"]
          telephone?: string | null
          type_demande?: string
          ville_ou_code_postal?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string | null
          comment: string | null
          created_at: string
          id: string
          is_visible: boolean
          job_id: string | null
          moderated_at: string | null
          moderated_by: string | null
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          job_id?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        Update: {
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          job_id?: string | null
          moderated_at?: string | null
          moderated_by?: string | null
          rating?: number
          reviewee_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          booking_id: string | null
          commission: number
          created_at: string
          description: string | null
          id: string
          net_amount: number
          payee_id: string | null
          payer_id: string
          status: Database["public"]["Enums"]["transaction_status"]
          stripe_payment_id: string | null
          stripe_payout_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          booking_id?: string | null
          commission?: number
          created_at?: string
          description?: string | null
          id?: string
          net_amount: number
          payee_id?: string | null
          payer_id: string
          status?: Database["public"]["Enums"]["transaction_status"]
          stripe_payment_id?: string | null
          stripe_payout_id?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string | null
          commission?: number
          created_at?: string
          description?: string | null
          id?: string
          net_amount?: number
          payee_id?: string | null
          payer_id?: string
          status?: Database["public"]["Enums"]["transaction_status"]
          stripe_payment_id?: string | null
          stripe_payout_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      assign_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      get_document_admin_notes: {
        Args: { _document_id: string }
        Returns: string
      }
      get_extra_cv_url: { Args: { _extra_user_id: string }; Returns: string }
      get_my_extra_cv_url: { Args: Record<PropertyKey, never>; Returns: string }
      get_my_phone: { Args: Record<PropertyKey, never>; Returns: string }
      get_my_stripe_account_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_public_chef_bio: {
        Args: { _user_id: string }
        Returns: {
          bio: string
        }[]
      }
      get_public_chef_identities: {
        Args: { _user_ids?: string[] }
        Returns: {
          avatar_url: string
          full_name: string
          user_id: string
        }[]
      }
      get_user_phone: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      users_have_relationship: {
        Args: { _a: string; _b: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "client" | "chef" | "extra" | "admin"
      application_status:
        | "pending"
        | "shortlisted"
        | "accepted"
        | "declined"
        | "withdrawn"
      booking_status:
        | "pending"
        | "accepted"
        | "declined"
        | "paid"
        | "completed"
        | "cancelled"
        | "refunded"
      document_status: "pending" | "approved" | "rejected"
      job_status: "open" | "filled" | "cancelled" | "completed"
      menu_category: "entree" | "plat" | "dessert" | "amuse_bouche" | "fromage"
      notification_type:
        | "new_booking"
        | "booking_accepted"
        | "booking_declined"
        | "booking_cancelled"
        | "new_application"
        | "application_accepted"
        | "application_declined"
        | "new_message"
        | "payment_received"
        | "payout_completed"
        | "new_review"
        | "account_verified"
        | "admin_alert"
        | "new_registration"
        | "dispute_opened"
      project_request_status: "nouveau" | "contacte" | "converti" | "clos"
      transaction_status: "pending" | "completed" | "refunded" | "failed"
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
      app_role: ["client", "chef", "extra", "admin"],
      application_status: [
        "pending",
        "shortlisted",
        "accepted",
        "declined",
        "withdrawn",
      ],
      booking_status: [
        "pending",
        "accepted",
        "declined",
        "paid",
        "completed",
        "cancelled",
        "refunded",
      ],
      document_status: ["pending", "approved", "rejected"],
      job_status: ["open", "filled", "cancelled", "completed"],
      menu_category: ["entree", "plat", "dessert", "amuse_bouche", "fromage"],
      notification_type: [
        "new_booking",
        "booking_accepted",
        "booking_declined",
        "booking_cancelled",
        "new_application",
        "application_accepted",
        "application_declined",
        "new_message",
        "payment_received",
        "payout_completed",
        "new_review",
        "account_verified",
        "admin_alert",
        "new_registration",
        "dispute_opened",
      ],
      project_request_status: ["nouveau", "contacte", "converti", "clos"],
      transaction_status: ["pending", "completed", "refunded", "failed"],
    },
  },
} as const
