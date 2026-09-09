import catHotelware from "@/assets/cat-hotelware.jpg";
import catDinnerware from "@/assets/cat-dinnerware.jpg";
import catServeware from "@/assets/cat-serveware.jpg";
import catKitchenware from "@/assets/cat-kitchenware.jpg";
import { supabase } from "@/integrations/supabase/client";
import { isStoragePath, resolveImageUrls } from "@/lib/product-images";
import type { Category, Product, SiteSettings, Testimonial } from "@/lib/types";

/**
 * Fetches ALL testimonials regardless of active/featured status.
 * Used by the homepage to display every testimonial that exists.
 */
export async function fetchAllTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, customer_name, business_name, testimonial, rating, featured, active")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    ...(row.business_name ? { businessName: row.business_name } : {}),
    testimonial: row.testimonial,
    ...(row.rating != null ? { rating: row.rating } : {}),
    featured: row.featured,
    active: row.active,
  }));
}

/**
 * Database-backed catalogue reads. This module intentionally does not change
 * any UI components; callers can adopt it incrementally.
 */

const categoryImageBySlug: Record<string, string> = {
  hotelware: catHotelware,
  dinnerware: catDinnerware,
  serveware: catServeware,
  kitchenware: catKitchenware,
};

/** Desired display order for categories. */
const CATEGORY_ORDER = ["hotelware", "dinnerware", "serveware", "kitchenware"];

function categoryImage(slug: string): string {
  return categoryImageBySlug[slug] ?? "";
}

export async function fetchActiveCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, image_url, active")
    .eq("active", true)
    .order("created_at");

  if (error) throw error;

  const rows = data ?? [];

  // Resolve any storage-path image_urls to signed URLs
  const storagePaths = rows
    .map((row) => row.image_url)
    .filter((url): url is string => !!url && isStoragePath(url));

  const signedMap = new Map<string, string>();
  if (storagePaths.length > 0) {
    const resolved = await resolveImageUrls(storagePaths);
    storagePaths.forEach((path, i) => {
      if (resolved[i]) signedMap.set(path, resolved[i]);
    });
  }

  const mapped = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    image:
      row.image_url
        ? isStoragePath(row.image_url)
          ? signedMap.get(row.image_url) ?? categoryImage(row.slug)
          : row.image_url
        : categoryImage(row.slug),
    active: row.active,
  }));

  // Stable display order: Hotelware → Dinnerware → Serveware → Kitchenware
  mapped.sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.slug);
    const bi = CATEGORY_ORDER.indexOf(b.slug);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });

  return mapped;
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, category_id, short_description, detailed_description, images, specifications, featured, active")
    .eq("active", true)
    .order("name");

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug ?? row.id,
    name: row.name,
    categoryId: row.category_id ?? "",
    shortDescription: row.short_description,
    ...(row.detailed_description ? { detailedDescription: row.detailed_description } : {}),
    images: row.images || [],
    ...(row.specifications ? { specifications: row.specifications } : {}),
    featured: row.featured,
    active: row.active,
  }));
}

export async function fetchFeaturedProducts(): Promise<Product[]> {
  const products = await fetchActiveProducts();
  return products.filter((product) => product.featured);
}

export async function fetchProductBySlug(slug: string): Promise<Product | undefined> {
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, category_id, short_description, detailed_description, images, specifications, featured, active")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) throw error;
  if (!data) return undefined;

  return {
    id: data.id,
    slug: data.slug ?? data.id,
    name: data.name,
    categoryId: data.category_id ?? "",
    shortDescription: data.short_description,
    ...(data.detailed_description ? { detailedDescription: data.detailed_description } : {}),
    images: data.images || [],
    ...(data.specifications ? { specifications: data.specifications } : {}),
    featured: data.featured,
    active: data.active,
  };
}

export async function fetchActiveTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, customer_name, business_name, testimonial, rating, featured, active")
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    ...(row.business_name ? { businessName: row.business_name } : {}),
    testimonial: row.testimonial,
    ...(row.rating != null ? { rating: row.rating } : {}),
    featured: row.featured,
    active: row.active,
  }));
}

export async function fetchFeaturedTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, customer_name, business_name, testimonial, rating, featured, active")
    .eq("active", true)
    .eq("featured", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    ...(row.business_name ? { businessName: row.business_name } : {}),
    testimonial: row.testimonial,
    ...(row.rating != null ? { rating: row.rating } : {}),
    featured: row.featured,
    active: row.active,
  }));
}

export async function fetchSiteSettings(): Promise<SiteSettings | undefined> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("company_name, legal_name, phone, whatsapp, email, address, business_hours, instagram, homepage_copy, section_visibility")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return undefined;

  const homepage = (data.homepage_copy ?? {}) as Record<string, unknown>;
  const sections = (data.section_visibility ?? {}) as Record<string, unknown>;
  const str = (value: unknown) => (typeof value === "string" ? value : "");

  return {
    companyName: data.company_name ?? "",
    legalName: data.legal_name ?? "",
    phone: data.phone ?? "",
    whatsapp: data.whatsapp ?? "",
    email: data.email ?? "",
    address: data.address ?? "",
    businessHours: data.business_hours ?? "",
    ...(data.instagram ? { instagram: data.instagram } : {}),
    homepage: {
      heroEyebrow: str(homepage["heroEyebrow"]),
      heroTitle: str(homepage["heroTitle"]),
      heroSubtitle: str(homepage["heroSubtitle"]),
      aboutSummary: str(homepage["aboutSummary"]),
    },
    sections: {
      showFeaturedProducts: sections["showFeaturedProducts"] !== false,
      showCategories: sections["showCategories"] !== false,
      showTestimonials: sections["showTestimonials"] !== false,
    },
  };
}

export interface EnquiryInput {
  customerName: string;
  businessName?: string;
  phone: string;
  email: string;
  productSlug?: string;
  quantity?: string;
  requirement?: string;
}

/** Resolves a product slug to its database UUID; returns null when unknown. */
export async function resolveProductId(slug: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("products")
    .select("id")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) throw error;
  return data?.id ?? null;
}

/**
 * Persists a complete enquiry record and returns its id.
 *
 * The id is generated client-side because anonymous visitors may insert but not
 * read enquiries (RLS), so the insert cannot return the created row.
 */
export async function createEnquiry(input: EnquiryInput): Promise<string> {
  const productId = input.productSlug ? await resolveProductId(input.productSlug) : null;
  const id = crypto.randomUUID();

  const { error } = await supabase.from("enquiries").insert({
    id,
    customer_name: input.customerName,
    business_name: input.businessName?.trim() ? input.businessName.trim() : null,
    phone: input.phone,
    email: input.email,
    product_id: productId,
    quantity: input.quantity?.trim() ? input.quantity.trim() : null,
    requirement: input.requirement?.trim() ? input.requirement.trim() : null,
  });

  if (error) throw error;
  return id;
}
