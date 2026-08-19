export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.15" };
  public: {
    Tables: {
      categories: {
        Row: { id: string; name: string; image_url: string | null; active: boolean; created_at: string; updated_at: string; slug: string };
        Insert: { id?: string; name: string; image_url?: string | null; active?: boolean; created_at?: string; updated_at?: string; slug: string };
        Update: { id?: string; name?: string; image_url?: string | null; active?: boolean; created_at?: string; updated_at?: string; slug?: string };
        Relationships: [];
      };
      products: {
        Row: { id: string; category_id: string | null; name: string; short_description: string; detailed_description: string | null; images: string[]; specifications: string | null; featured: boolean; active: boolean; created_at: string; updated_at: string; slug: string | null };
        Insert: { id?: string; category_id?: string | null; name: string; short_description: string; detailed_description?: string | null; images?: string[]; specifications?: string | null; featured?: boolean; active?: boolean; created_at?: string; updated_at?: string; slug?: string | null };
        Update: { id?: string; category_id?: string | null; name?: string; short_description?: string; detailed_description?: string | null; images?: string[]; specifications?: string | null; featured?: boolean; active?: boolean; created_at?: string; updated_at?: string; slug?: string | null };
        Relationships: [{ foreignKeyName: "products_category_id_fkey"; columns: ["category_id"]; isOneToOne: false; referencedRelation: "categories"; referencedColumns: ["id"] }];
      };
      testimonials: {
        Row: { id: string; customer_name: string; business_name: string | null; testimonial: string; rating: number | null; active: boolean; featured: boolean; created_at: string; updated_at: string };
        Insert: { id?: string; customer_name: string; business_name?: string | null; testimonial: string; rating?: number | null; active?: boolean; featured?: boolean; created_at?: string; updated_at?: string };
        Update: { id?: string; customer_name?: string; business_name?: string | null; testimonial?: string; rating?: number | null; active?: boolean; featured?: boolean; created_at?: string; updated_at?: string };
        Relationships: [];
      };
      enquiries: {
        Row: { id: string; customer_name: string; business_name: string | null; phone: string; email: string; product_id: string | null; quantity: string | null; requirement: string | null; submitted_at: string; status: string; internal_notes: string | null; updated_at: string };
        Insert: { id?: string; customer_name: string; business_name?: string | null; phone: string; email: string; product_id?: string | null; quantity?: string | null; requirement?: string | null; submitted_at?: string; status?: string; internal_notes?: string | null; updated_at?: string };
        Update: { id?: string; customer_name?: string; business_name?: string | null; phone?: string; email?: string; product_id?: string | null; quantity?: string | null; requirement?: string | null; submitted_at?: string; status?: string; internal_notes?: string | null; updated_at?: string };
        Relationships: [{ foreignKeyName: "enquiries_product_id_fkey"; columns: ["product_id"]; isOneToOne: false; referencedRelation: "products"; referencedColumns: ["id"] }];
      };
      site_settings: {
        Row: { id: string; phone: string | null; whatsapp: string | null; email: string | null; address: string | null; business_hours: string | null; instagram: string | null; homepage_copy: Json; section_visibility: Json; created_at: string; updated_at: string; company_name: string | null; legal_name: string | null };
        Insert: { id?: string; phone?: string | null; whatsapp?: string | null; email?: string | null; address?: string | null; business_hours?: string | null; instagram?: string | null; homepage_copy?: Json; section_visibility?: Json; created_at?: string; updated_at?: string; company_name?: string | null; legal_name?: string | null };
        Update: { id?: string; phone?: string | null; whatsapp?: string | null; email?: string | null; address?: string | null; business_hours?: string | null; instagram?: string | null; homepage_copy?: Json; section_visibility?: Json; created_at?: string; updated_at?: string; company_name?: string | null; legal_name?: string | null };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof DefaultSchema["Tables"]> = DefaultSchema["Tables"][T]["Update"];
export type Enums<T extends keyof DefaultSchema["Enums"]> = DefaultSchema["Enums"][T];
