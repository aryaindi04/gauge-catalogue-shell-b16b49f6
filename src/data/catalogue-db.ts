import catAmenities from "@/assets/cat-amenities.jpg";
import catBuffet from "@/assets/cat-buffet.jpg";
import catLinen from "@/assets/cat-linen.jpg";
import catTableware from "@/assets/cat-tableware.jpg";
import { supabase } from "@/integrations/supabase/client";
import type { Category, Product, SiteSettings, Testimonial } from "@/lib/types";

/**
 * Database-backed catalogue reads. This module intentionally does not change
 * any UI components; callers can adopt it incrementally.
 */

const categoryImageBySlug: Record<string, string> = {
  tableware: catTableware,
  "buffet-service": catBuffet,
  linen: catLinen,
  "guest-amenities": catAmenities,
};

const categoryOrder = ["tableware", "buffet-service", "linen", "guest-amenities"];

function categoryImage(slug: string): string {
  return categoryImageBySlug[slug] ?? catTableware;
}

export async function fetchActiveCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, image_url, active")
    .eq("active", true);

  if (error) throw error;

  return (data ?? [])
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      image: row.image_url || categoryImage(row.slug),
      active: row.active,
    }))
    .sort((a, b) => {
      const aIndex = categoryOrder.indexOf(a.slug);
      const bIndex = categoryOrder.indexOf(b.slug);
      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });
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
    detailedDescription: row.detailed_description ?? undefined,
    images: row.images,
    specifications: row.specifications ?? undefined,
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
    detailedDescription: data.detailed_description ?? undefined,
    images: data.images,
    specifications: data.specifications ?? undefined,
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
    businessName: row.business_name ?? undefined,
    testimonial: row.testimonial,
    rating: row.rating ?? undefined,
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

  const homepage = data.homepage_copy as Record<string, unknown>;
  const sections = data.section_visibility as Record<string, unknown>;

  return {
    companyName: data.company_name ?? "",
    legalName: data.legal_name ?? "",
    phone: data.phone ?? "",
    whatsapp: data.whatsapp ?? "",
    email: data.email ?? "",
    address: data.address ?? "",
    businessHours: data.business_hours ?? "",
    instagram: data.instagram ?? undefined,
    homepage: {
      heroEyebrow: typeof homepage.heroEyebrow === "string" ? homepage.heroEyebrow : "",
      heroTitle: typeof homepage.heroTitle === "string" ? homepage.heroTitle : "",
      heroSubtitle: typeof homepage.heroSubtitle === "string" ? homepage.heroSubtitle : "",
      aboutSummary: typeof homepage.aboutSummary === "string" ? homepage.aboutSummary : "",
    },
    sections: {
      showFeaturedProducts: sections.showFeaturedProducts === true,
      showCategories: sections.showCategories === true,
      showTestimonials: sections.showTestimonials === true,
    },
  };
}
