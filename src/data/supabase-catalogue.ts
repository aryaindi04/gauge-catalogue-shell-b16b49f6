import { supabase } from "@/lib/supabase";
import type { Category, Product, SiteSettings, Testimonial } from "@/lib/types";

/**
 * Supabase-backed read layer for Backend V1.
 *
 * This module intentionally does not change the UI or replace the prototype
 * catalogue yet. Routes/components can adopt these functions incrementally.
 */

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, image_url, active")
    .eq("active", true)
    .order("name");

  if (error) throw error;

  return (data ?? []).map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    image: category.image_url ?? "",
    active: category.active,
  }));
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, category_id, short_description, detailed_description, images, specifications, featured, active",
    )
    .eq("active", true)
    .order("name");

  if (error) throw error;

  return (data ?? []).map((product) => ({
    id: product.id,
    slug: product.slug ?? product.id,
    name: product.name,
    categoryId: product.category_id ?? "",
    shortDescription: product.short_description,
    detailedDescription: product.detailed_description ?? undefined,
    images: product.images ?? [],
    specifications: product.specifications ?? undefined,
    featured: product.featured,
    active: product.active,
  }));
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, customer_name, business_name, testimonial, rating, featured, active")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((testimonial) => ({
    id: testimonial.id,
    customerName: testimonial.customer_name,
    businessName: testimonial.business_name ?? undefined,
    testimonial: testimonial.testimonial,
    rating: testimonial.rating ?? undefined,
    featured: testimonial.featured,
    active: testimonial.active,
  }));
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "company_name, legal_name, phone, whatsapp, email, address, business_hours, instagram, homepage_copy, section_visibility",
    )
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const homepage = (data.homepage_copy ?? {}) as Partial<SiteSettings["homepage"]>;
  const sections = (data.section_visibility ?? {}) as Partial<SiteSettings["sections"]>;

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
      heroEyebrow: homepage.heroEyebrow ?? "",
      heroTitle: homepage.heroTitle ?? "",
      heroSubtitle: homepage.heroSubtitle ?? "",
      aboutSummary: homepage.aboutSummary ?? "",
    },
    sections: {
      showFeaturedProducts: sections.showFeaturedProducts ?? true,
      showCategories: sections.showCategories ?? true,
      showTestimonials: sections.showTestimonials ?? true,
    },
  };
}
