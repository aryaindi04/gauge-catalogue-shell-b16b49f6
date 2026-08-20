import catAmenities from "@/assets/cat-amenities.jpg";
import catBuffet from "@/assets/cat-buffet.jpg";
import catLinen from "@/assets/cat-linen.jpg";
import catTableware from "@/assets/cat-tableware.jpg";
import { supabase } from "@/integrations/supabase/client";
import type { Category, Product, SiteSettings, Testimonial } from "@/lib/types";
import {
  categories as prototypeCategories,
  products as prototypeProducts,
  testimonials as prototypeTestimonials,
} from "@/data/catalogue";

/** Database-backed catalogue reads with temporary prototype fallback until verified product data is available. */

const categoryImageBySlug: Record<string, string> = {
  tableware: catTableware,
  "buffet-service": catBuffet,
  linen: catLinen,
  "guest-amenities": catAmenities,
};

function categoryImage(slug: string): string {
  return categoryImageBySlug[slug] ?? catTableware;
}

export async function fetchActiveCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, image_url, active")
    .eq("active", true)
    .order("name");
  if (error) throw error;
  await syncHomepageTestimonials();
  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    image: row.image_url || categoryImage(row.slug),
    active: row.active,
  }));
}

function mapPrototypeProductsToDatabaseCategories(dbCategories: Category[]): Product[] {
  const categoryIdBySlug = new Map(dbCategories.map((category) => [category.slug, category.id]));
  return prototypeProducts.map((product) => {
    const prototypeCategory = prototypeCategories.find((category) => category.id === product.categoryId);
    return {
      ...product,
      categoryId: prototypeCategory ? categoryIdBySlug.get(prototypeCategory.slug) ?? product.categoryId : product.categoryId,
    };
  });
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, category_id, short_description, detailed_description, images, specifications, featured, active")
    .eq("active", true)
    .order("name");
  if (error) throw error;

  if (data && data.length > 0) {
    return data.map((row) => ({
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

  return mapPrototypeProductsToDatabaseCategories(await fetchActiveCategories());
}

export async function fetchFeaturedProducts(): Promise<Product[]> {
  return (await fetchActiveProducts()).filter((product) => product.featured);
}

export async function fetchProductBySlug(slug: string): Promise<Product | undefined> {
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, category_id, short_description, detailed_description, images, specifications, featured, active")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  if (data) {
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
  return (await fetchActiveProducts()).find((product) => product.slug === slug);
}

function mapDatabaseTestimonials(data: Array<{
  id: string;
  customer_name: string;
  business_name: string | null;
  testimonial: string;
  rating: number | null;
  featured: boolean;
  active: boolean;
}>): Testimonial[] {
  return data.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    businessName: row.business_name ?? undefined,
    testimonial: row.testimonial,
    rating: row.rating ?? undefined,
    featured: row.featured,
    active: row.active,
  }));
}

export async function fetchActiveTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, customer_name, business_name, testimonial, rating, featured, active")
    .eq("active", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return mapDatabaseTestimonials(data ?? []);
}

/**
 * Loads approved database testimonials into the existing homepage data source.
 * When the table is empty, the clearly-labelled prototype testimonials remain in place.
 */
export async function syncHomepageTestimonials(): Promise<void> {
  const testimonials = await fetchActiveTestimonials();
  if (testimonials.length === 0) return;
  prototypeTestimonials.splice(0, prototypeTestimonials.length, ...testimonials);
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
