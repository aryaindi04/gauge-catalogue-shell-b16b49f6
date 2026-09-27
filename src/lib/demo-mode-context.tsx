/**
 * Demo Mode — In-memory sandbox for the Admin panel.
 *
 * When demo mode is active, all admin reads come from React state and all
 * writes mutate that state instead of calling Supabase. The in-memory state
 * is seeded once from the real (anon-accessible) Supabase data and is
 * discarded on refresh / exit.
 *
 * No Supabase INSERT, UPDATE, DELETE, or storage write is ever performed
 * while demo mode is active.
 */

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

// ── Types used by the admin panel ──────────────────────────────────────────

export type DemoProduct = Tables<"products">;
export type DemoCategory = Tables<"categories">;
export type DemoTestimonial = Tables<"testimonials">;
export type DemoEnquiry = {
  id: string;
  customer_name: string;
  business_name: string | null;
  phone: string;
  email: string;
  product_id: string | null;
  quantity: string | null;
  requirement: string | null;
  status: string;
  submitted_at: string;
  updated_at: string;
  internal_notes: string | null;
};

export interface DemoSiteSettings {
  id: string;
  company_name: string | null;
  legal_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  business_hours: string | null;
  instagram: string | null;
  homepage_copy: any;
  updated_at: string;
}

export interface DemoState {
  products: DemoProduct[];
  categories: DemoCategory[];
  testimonials: DemoTestimonial[];
  enquiries: DemoEnquiry[];
  siteSettings: DemoSiteSettings | null;
}

// ── Module-level flag (accessible from the route guard, outside React) ─────

let _isDemoMode = false;

/** Non-React check for use in TanStack Router beforeLoad (runs before render). */
export function isDemoModeActive(): boolean {
  return _isDemoMode;
}

// ── Sample enquiry data (anon cannot SELECT enquiries) ─────────────────────

const SAMPLE_ENQUIRIES: DemoEnquiry[] = [
  {
    id: "demo-enq-001",
    customer_name: "Priya Mehta",
    business_name: "The Grand Pavilion Hotel",
    phone: "+91 98765 43210",
    email: "priya.mehta@grandpavilion.example",
    product_id: null,
    quantity: "200",
    requirement:
      "We are renovating our banquet hall and need a full set of hotelware — chafing dishes, serving bowls, cutlery and glassware for 200 covers.",
    status: "New",
    submitted_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    internal_notes: null,
  },
  {
    id: "demo-enq-002",
    customer_name: "Ravi Kumar",
    business_name: "Spice Route Catering",
    phone: "+91 91234 56789",
    email: "ravi@spiceroute.example",
    product_id: null,
    quantity: "50",
    requirement:
      "Looking for stainless steel chafing dishes and serving trays for outdoor catering events. Need durable, professional-grade equipment.",
    status: "Contacted",
    submitted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    internal_notes: "Called on 24 Sept. Will follow up with quote by Friday.",
  },
  {
    id: "demo-enq-003",
    customer_name: "Anita Sharma",
    business_name: "Lakeview Resort & Spa",
    phone: "+91 87654 32100",
    email: "anita.sharma@lakeview.example",
    product_id: null,
    quantity: "100",
    requirement:
      "Require bone china dinnerware sets for fine dining restaurant. Interested in custom branding options.",
    status: "Quoted",
    submitted_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    internal_notes: "Sent quotation for 100 sets. Awaiting confirmation. Budget ~₹4.5L.",
  },
];

// ── Context ────────────────────────────────────────────────────────────────

interface DemoModeContextValue {
  /** True while the sandbox is active. */
  isDemoMode: boolean;

  /** The sandbox data. null until `enterDemoMode` resolves. */
  demoState: DemoState | null;

  /** Enter demo mode — fetches seed data (read-only) from Supabase. */
  enterDemoMode: () => Promise<void>;

  /** Exit demo mode — discards all in-memory state. */
  exitDemoMode: () => void;

  // ── Setters for each entity ──

  setDemoProducts: React.Dispatch<React.SetStateAction<DemoProduct[]>>;
  setDemoCategories: React.Dispatch<React.SetStateAction<DemoCategory[]>>;
  setDemoTestimonials: React.Dispatch<React.SetStateAction<DemoTestimonial[]>>;
  setDemoEnquiries: React.Dispatch<React.SetStateAction<DemoEnquiry[]>>;
  setDemoSiteSettings: React.Dispatch<React.SetStateAction<DemoSiteSettings | null>>;
}

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

// ── Provider ───────────────────────────────────────────────────────────────

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [products, setProducts] = useState<DemoProduct[]>([]);
  const [categories, setCategories] = useState<DemoCategory[]>([]);
  const [testimonials, setTestimonials] = useState<DemoTestimonial[]>([]);
  const [enquiries, setEnquiries] = useState<DemoEnquiry[]>([]);
  const [siteSettings, setSiteSettings] = useState<DemoSiteSettings | null>(null);
  const [loaded, setLoaded] = useState(false);

  const enterDemoMode = useCallback(async () => {
    // Fetch seed data (read-only, safe anon SELECT).
    const [prodRes, catRes, testRes, ssRes] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase.from("testimonials").select("*").order("created_at", { ascending: false }),
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
    ]);

    setProducts(prodRes.data ?? []);
    setCategories(catRes.data ?? []);
    setTestimonials(testRes.data ?? []);
    setEnquiries([...SAMPLE_ENQUIRIES]);
    setSiteSettings(ssRes.data ?? null);
    setLoaded(true);

    _isDemoMode = true;
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    _isDemoMode = false;
    setIsDemoMode(false);
    setProducts([]);
    setCategories([]);
    setTestimonials([]);
    setEnquiries([]);
    setSiteSettings(null);
    setLoaded(false);
  }, []);

  const demoState: DemoState | null =
    isDemoMode && loaded
      ? { products, categories, testimonials, enquiries, siteSettings }
      : null;

  return (
    <DemoModeContext.Provider
      value={{
        isDemoMode,
        demoState,
        enterDemoMode,
        exitDemoMode,
        setDemoProducts: setProducts,
        setDemoCategories: setCategories,
        setDemoTestimonials: setTestimonials,
        setDemoEnquiries: setEnquiries,
        setDemoSiteSettings: setSiteSettings,
      }}
    >
      {children}
    </DemoModeContext.Provider>
  );
}

// ── Hook ───────────────────────────────────────────────────────────────────

export function useDemoMode(): DemoModeContextValue {
  const ctx = useContext(DemoModeContext);
  if (!ctx) {
    throw new Error("useDemoMode must be used within <DemoModeProvider>");
  }
  return ctx;
}
