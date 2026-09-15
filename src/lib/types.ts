/**
 * Core domain types for the Gauge16 Hotelwares catalogue.
 * These mirror the intended database schema so the public site can be
 * switched from local prototype data to Lovable Cloud without UI changes.
 */

export interface Category {
  id: string;
  slug: string;
  name: string;
  image: string;
  active: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  detailedDescription?: string;
  /** One or more images; first entry is the primary image. */
  images: string[];
  /** Optional free-form specifications / details text. */
  specifications?: string;
  featured: boolean;
  active: boolean;
}

export interface Testimonial {
  id: string;
  customerName: string;
  businessName?: string;
  testimonial: string;
  rating?: number;
  featured: boolean;
  active?: boolean;
}


/** A curated Instagram Reel/video card shown on the homepage. */
export interface InstagramReel {
  id: string;
  /** Thumbnail image URL/import used for the card visual. */
  thumbnail: string;
  /** Optional short caption. */
  caption?: string;
  /** External link to the Reel on Instagram. */
  url: string;
  active: boolean;
}

export type EnquiryStatus = "New" | "Contacted" | "Quoted" | "Closed";

export interface Enquiry {
  id: string;
  customerName: string;
  businessName?: string;
  phone: string;
  email?: string;
  productId?: string;
  quantity?: string;
  message?: string;
  submittedAt: string;
  status: EnquiryStatus;
  internalNotes?: string;
}

export interface SiteSettings {
  companyName: string;
  legalName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  businessHours: string;
  instagram?: string;
  homepage: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    aboutSummary: string;
  };
  sections: {
    showFeaturedProducts: boolean;
    showCategories: boolean;
    showTestimonials: boolean;
  };
}
