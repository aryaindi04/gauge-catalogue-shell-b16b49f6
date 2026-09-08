/**
 * TEMPORARY prototype content. Structure matches src/lib/types.ts so this
 * module can be replaced by database queries with no component changes.
 * All copy/images here are placeholders pending verified Gauge16 content.
 */
import catTableware from "@/assets/cat-tableware.jpg";
import catBuffet from "@/assets/cat-buffet.jpg";
import catLinen from "@/assets/cat-linen.jpg";
import catAmenities from "@/assets/cat-amenities.jpg";
import reel1 from "@/assets/reels/reel-1.jpg";
import reel2 from "@/assets/reels/reel-2.jpg";
import reel3 from "@/assets/reels/reel-3.jpg";
import reel4 from "@/assets/reels/reel-4.jpg";
import type {
  Category,
  InstagramReel,
  Product,
  SiteSettings,
  Testimonial,
} from "@/lib/types";

export const siteSettings: SiteSettings = {
  companyName: "Gauge16 Hotelwares",
  legalName: "Gauge16 Hotelwares LLP",
  phone: "+91 00000 00000",
  whatsapp: "910000000000",
  email: "sales@example.com",
  address: "Address to be confirmed, India",
  businessHours: "Mon – Sat, 10:00 – 19:00 IST",
  instagram: "https://www.instagram.com/gauge16hotelwares/",
  homepage: {
    heroEyebrow: "B2B hospitality supplies",
    heroTitle: "Hotelware supplied at hospitality scale",
    heroSubtitle:
      "Tableware, buffet equipment, linen and guest amenities for hotels, resorts, restaurants and catering operations. Browse the catalogue and request a quote for your requirement.",
    aboutSummary:
      "Gauge16 Hotelwares LLP supplies hospitality products to hotels, restaurants and catering businesses. We work on a quotation basis so pricing reflects your volume, specification and delivery needs.",
  },
  sections: {
    showFeaturedProducts: true,
    showCategories: true,
    showTestimonials: true,
  },
};

export const categories: Category[] = [
  {
    id: "cat-tableware",
    slug: "tableware",
    name: "Tableware & Crockery",
    image: catTableware,
    active: true,
  },
  {
    id: "cat-buffet",
    slug: "buffet-service",
    name: "Buffet & Service Equipment",
    image: catBuffet,
    active: true,
  },
  {
    id: "cat-linen",
    slug: "linen",
    name: "Linen & Towels",
    image: catLinen,
    active: true,
  },
  {
    id: "cat-amenities",
    slug: "guest-amenities",
    name: "Guest Amenities",
    image: catAmenities,
    active: true,
  },
];

export const products: Product[] = [
  {
    id: "p-1",
    slug: "hotel-dinner-plate-set",
    name: "Hotel Dinner Plate — Porcelain",
    categoryId: "cat-tableware",
    shortDescription:
      "Reinforced white porcelain dinner plate for high-turnover banquet and restaurant service.",
    detailedDescription:
      "A plain white porcelain dinner plate intended for daily commercial service. Rolled edge profile for chip resistance, glazed finish suitable for commercial dishwashers.",
    images: [catTableware],
    specifications: "Material: porcelain\nFinish: glazed white\nPack size: on request",
    featured: true,
    active: true,
  },
  {
    id: "p-2",
    slug: "rectangular-chafing-dish",
    name: "Rectangular Chafing Dish",
    categoryId: "cat-buffet",
    shortDescription:
      "Stainless steel chafing dish with hinged lid for buffet and banquet food holding.",
    detailedDescription:
      "Stainless steel chafing dish with fuel holders and a removable food pan. Suited to breakfast buffets, banquet halls and outdoor catering setups.",
    images: [catBuffet],
    specifications: "Material: stainless steel\nCapacity: on request\nLid: hinged",
    featured: true,
    active: true,
  },
  {
    id: "p-3",
    slug: "cotton-bath-towel",
    name: "Cotton Bath Towel",
    categoryId: "cat-linen",
    shortDescription: "Absorbent cotton bath towel for guest rooms and spa areas.",
    images: [catLinen],
    specifications: "Material: cotton\nGSM: options on request\nColour: white",
    featured: true,
    active: true,
  },
  {
    id: "p-4",
    slug: "guest-amenity-kit",
    name: "Guest Amenity Kit",
    categoryId: "cat-amenities",
    shortDescription:
      "Guest room amenity set including soap and bottled toiletries with neutral packaging.",
    detailedDescription:
      "A basic guest amenity kit for rooms and suites. Packaging and fill sizes can be adjusted to your property standard.",
    images: [catAmenities],
    featured: true,
    active: true,
  },
  {
    id: "p-5",
    slug: "stainless-cutlery-set",
    name: "Stainless Steel Cutlery Set",
    categoryId: "cat-tableware",
    shortDescription: "Mirror-polished cutlery set for restaurant and banquet table settings.",
    images: [catTableware],
    specifications: "Material: stainless steel\nFinish: mirror polish",
    featured: false,
    active: true,
  },
  {
    id: "p-6",
    slug: "table-linen-set",
    name: "Banquet Table Linen",
    categoryId: "cat-linen",
    shortDescription: "Table cloths and napkins in neutral tones for banquet and event service.",
    images: [catLinen],
    featured: false,
    active: true,
  },
];

/**
 * TEMPORARY placeholder testimonials for the prototype layout only.
 * These are NOT real customer testimonials and must be replaced with
 * verified feedback before launch.
 */
export const testimonials: Testimonial[] = [
  {
    id: "t-1",
    customerName: "Placeholder name",
    businessName: "Sample hotel — placeholder",
    testimonial:
      "Placeholder testimonial text used to preview this section's layout. Verified client feedback will replace this copy.",
    rating: 5,
    featured: true,
    active: true,
  },
  {
    id: "t-2",
    customerName: "Placeholder name",
    businessName: "Sample restaurant — placeholder",
    testimonial:
      "Placeholder testimonial text used to preview this section's layout. Verified client feedback will replace this copy.",
    rating: 5,
    featured: true,
    active: true,
  },
  {
    id: "t-3",
    customerName: "Placeholder name",
    businessName: "Sample catering business — placeholder",
    testimonial:
      "Placeholder testimonial text used to preview this section's layout. Verified client feedback will replace this copy.",
    rating: 4,
    featured: true,
    active: true,
  },
];

/**
 * TEMPORARY placeholder Instagram Reels. Replace `url`, `thumbnail` and
 * `caption` with 3–4 actual Gauge16 Reels — this is the single source for them.
 */
export const instagramReels: InstagramReel[] = [
  {
    id: "r-1",
    thumbnail: reel1,
    caption: "Placeholder reel — tableware range",
    url: "https://www.instagram.com/reel/DaiQn14hHTo/?stkn=MXRlbGFnNTRxeHIyNQ==",
    active: true,
  },
  {
    id: "r-2",
    thumbnail: reel2,
    caption: "Placeholder reel — buffet setup",
    url: "https://www.instagram.com/reel/Dbx3mbUy0QC/?stkn=MXJnOGwweWpxYW90Zw==",
    active: true,
  },
  {
    id: "r-3",
    thumbnail: reel3,
    caption: "Placeholder reel — linen and towels",
    url: "https://www.instagram.com/reel/DZCA_5LBYUk/?stkn=MWs2Z25ndGR1eWc1ZA==",
    active: true,
  },
  {
    id: "r-4",
    thumbnail: reel4,
    caption: "Placeholder reel — guest amenities",
    url: "https://www.instagram.com/reel/DXYoaslD_ut/?stkn=ZjczNmptdTNieW02",
    active: true,
  },
];

export const activeReels = () => instagramReels.filter((r) => r.active);

/* ---- Read helpers (swap these for data queries later) ---- */

export const activeCategories = () => categories.filter((c) => c.active);

export const activeProducts = () => products.filter((p) => p.active);

export const featuredProducts = () => activeProducts().filter((p) => p.featured);

export const getProductBySlug = (slug: string) =>
  activeProducts().find((p) => p.slug === slug);

export const getCategoryById = (id: string) => categories.find((c) => c.id === id);

export function searchProducts(query: string, categorySlug?: string) {
  const q = query.trim().toLowerCase();
  return activeProducts().filter((p) => {
    const category = getCategoryById(p.categoryId);
    const matchesCategory = !categorySlug || category?.slug === categorySlug;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      (category?.name.toLowerCase().includes(q) ?? false);
    return matchesCategory && matchesQuery;
  });
}

export const whatsappUrl = (message?: string) =>
  `https://wa.me/${siteSettings.whatsapp}${
    message ? `?text=${encodeURIComponent(message)}` : ""
  }`;
