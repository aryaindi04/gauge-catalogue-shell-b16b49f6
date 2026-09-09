/**
 * TEMPORARY prototype content. Structure matches src/lib/types.ts so this
 * module can be replaced by database queries with no component changes.
 * All copy/images here are placeholders pending verified Gauge16 content.
 */
import catHotelware from "@/assets/cat-hotelware.jpg";
import catDinnerware from "@/assets/cat-dinnerware.jpg";
import catServeware from "@/assets/cat-serveware.jpg";
import catKitchenware from "@/assets/cat-kitchenware.jpg";
import reel1 from "@/assets/reels/reel-1.jpg";
import reel2 from "@/assets/reels/reel-2.jpg";
import reel3 from "@/assets/reels/reel-3.jpg";
import reel4 from "@/assets/reels/reel-4.jpg";
import prodBoneChinaTeaSet from "@/assets/products/bone-china-tea-set.jpg";
import prodRoomServiceTray from "@/assets/products/room-service-tray.jpg";
import prodDinnerPlateSet from "@/assets/products/dinner-plate-set.jpg";
import prodSoupBowlCollection from "@/assets/products/soup-bowl-collection.jpg";
import prodChafingDish from "@/assets/products/chafing-dish.jpg";
import prodServingPlatter from "@/assets/products/serving-platter.jpg";
import prodStockpot from "@/assets/products/stockpot.jpg";
import prodChefsKnifeSet from "@/assets/products/chefs-knife-set.jpg";
import type {
  Category,
  InstagramReel,
  Product,
  SiteSettings,
  Testimonial,
} from "@/lib/types";
import { calculateRelevanceScore, SEARCH_THRESHOLD } from "@/lib/search";

export const siteSettings: SiteSettings = {
  companyName: "Gauge16 Hotelwares",
  legalName: "Gauge16 Hotelwares LLP",
  phone: "+91 00000 00000",
  whatsapp: "910000000000",
  email: "sales@example.com",
  address: "Address to be confirmed, India",
  businessHours: "Mon – Sat, 10:00 – 19:00 IST",
  instagram: "https://www.instagram.com/gauge16hotelwares?stkn=OTczM2E5ZWR6cjRo",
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
    id: "cat-hotelware",
    slug: "hotelware",
    name: "Hotelware",
    image: catHotelware,
    active: true,
  },
  {
    id: "cat-dinnerware",
    slug: "dinnerware",
    name: "Dinnerware",
    image: catDinnerware,
    active: true,
  },
  {
    id: "cat-serveware",
    slug: "serveware",
    name: "Serveware",
    image: catServeware,
    active: true,
  },
  {
    id: "cat-kitchenware",
    slug: "kitchenware",
    name: "Kitchenware",
    image: catKitchenware,
    active: true,
  },
];

export const products: Product[] = [
  /* ── Hotelware ── */
  {
    id: "p-1",
    slug: "bone-china-tea-set",
    name: "Bone China Tea Set",
    categoryId: "cat-hotelware",
    shortDescription:
      "Premium bone china tea set with teapot, cups and saucers for luxury hotel room service and fine dining.",
    detailedDescription:
      "An elegant bone china tea set designed for hotel in-room dining and restaurant table service. Includes a teapot, cups, saucers and a sugar bowl with a refined gold-rim finish. Chip-resistant and suitable for commercial dishwashers.",
    images: [prodBoneChinaTeaSet],
    specifications: "Material: bone china\nFinish: gold rim\nSet: teapot, 6 cups & saucers, sugar bowl\nDishwasher safe: yes",
    featured: true,
    active: true,
  },
  {
    id: "p-2",
    slug: "stainless-steel-room-service-tray",
    name: "Stainless Steel Room Service Tray",
    categoryId: "cat-hotelware",
    shortDescription:
      "Polished stainless steel room service tray with cloche cover for hotel guest-room food delivery.",
    detailedDescription:
      "A premium room service tray with a mirror-polished cloche cover. Designed for hotel room dining, this tray features ergonomic handles and a non-slip base. Available in multiple sizes to suit different service standards.",
    images: [prodRoomServiceTray],
    specifications: "Material: 18/10 stainless steel\nFinish: mirror polish\nCloche: included\nSizes: available on request",
    featured: false,
    active: true,
  },

  /* ── Dinnerware ── */
  {
    id: "p-3",
    slug: "porcelain-dinner-plate-set",
    name: "Porcelain Dinner Plate Set",
    categoryId: "cat-dinnerware",
    shortDescription:
      "Reinforced white porcelain dinner plates for high-turnover restaurant and banquet service.",
    detailedDescription:
      "Commercial-grade porcelain dinner plates with a rolled edge profile for chip resistance. The glazed white finish is suitable for commercial dishwashers and maintains its appearance over thousands of cycles. Available in 10″ and 12″ diameters.",
    images: [prodDinnerPlateSet],
    specifications: "Material: porcelain\nFinish: glazed white\nDiameters: 10″, 12″\nPack size: on request",
    featured: true,
    active: true,
  },
  {
    id: "p-4",
    slug: "ceramic-soup-bowl-collection",
    name: "Ceramic Soup Bowl Collection",
    categoryId: "cat-dinnerware",
    shortDescription:
      "Stackable ceramic soup bowls in multiple sizes for restaurant, buffet and banquet use.",
    detailedDescription:
      "A versatile collection of ceramic soup bowls designed for commercial hospitality settings. The stackable design saves storage space, while the heavy-duty construction withstands daily commercial use. Available in 12 oz and 16 oz capacities.",
    images: [prodSoupBowlCollection],
    specifications: "Material: ceramic\nFinish: glazed white\nCapacity: 12 oz, 16 oz\nStackable: yes",
    featured: false,
    active: true,
  },

  /* ── Serveware ── */
  {
    id: "p-5",
    slug: "rectangular-chafing-dish",
    name: "Rectangular Chafing Dish",
    categoryId: "cat-serveware",
    shortDescription:
      "Stainless steel chafing dish with roll-top lid and fuel holders for buffet and banquet food holding.",
    detailedDescription:
      "A commercial-grade rectangular chafing dish with a roll-top lid for elegant buffet service. Features dual fuel holders, a removable water pan and food pan, and a sturdy folding frame. Ideal for breakfast buffets, banquet halls and outdoor catering setups.",
    images: [prodChafingDish],
    specifications: "Material: stainless steel\nCapacity: 9L / full-size GN pan\nLid: roll-top\nFuel holders: 2",
    featured: true,
    active: true,
  },
  {
    id: "p-6",
    slug: "stainless-steel-serving-platter",
    name: "Stainless Steel Serving Platter",
    categoryId: "cat-serveware",
    shortDescription:
      "Large oval serving platter in mirror-polished stainless steel for buffet displays and table service.",
    detailedDescription:
      "A premium oval serving platter in mirror-polished 18/10 stainless steel. The generous surface area suits main course presentations, appetiser displays and carving stations. The rolled rim provides strength and an elegant finish.",
    images: [prodServingPlatter],
    specifications: "Material: 18/10 stainless steel\nFinish: mirror polish\nShape: oval\nSizes: available on request",
    featured: false,
    active: true,
  },

  /* ── Kitchenware ── */
  {
    id: "p-7",
    slug: "commercial-stainless-steel-stockpot",
    name: "Commercial Stainless Steel Stockpot",
    categoryId: "cat-kitchenware",
    shortDescription:
      "Heavy-duty stainless steel stockpot with encapsulated base for commercial kitchen use.",
    detailedDescription:
      "A professional-grade stockpot designed for high-volume commercial kitchens. The tri-ply encapsulated base ensures even heat distribution, while the riveted handles and tight-fitting lid make it suitable for soups, stocks and large-batch cooking.",
    images: [prodStockpot],
    specifications: "Material: 18/10 stainless steel\nBase: tri-ply encapsulated\nCapacity: 20L, 40L, 60L\nInduction compatible: yes",
    featured: true,
    active: true,
  },
  {
    id: "p-8",
    slug: "professional-chefs-knife-set",
    name: "Professional Chef's Knife Set",
    categoryId: "cat-kitchenware",
    shortDescription:
      "High-carbon stainless steel chef's knife set for professional kitchen preparation.",
    detailedDescription:
      "A comprehensive set of professional chef's knives forged from high-carbon stainless steel. Includes a chef's knife, santoku, bread knife, utility knife, paring knife and honing steel. Ergonomic handles provide comfort during extended use.",
    images: [prodChefsKnifeSet],
    specifications: "Material: high-carbon stainless steel\nHandle: ergonomic composite\nSet: 6 knives + honing steel\nBlock: optional",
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
 * Instagram Reels — real Gauge16 content with local cover thumbnails.
 * Captions removed per design; ReelCard shows "Watch on Instagram" only.
 */
export const instagramReels: InstagramReel[] = [
  {
    id: "r-1",
    thumbnail: reel1,
    url: "https://www.instagram.com/reel/DaiQn14hHTo/?stkn=MXRlbGFnNTRxeHIyNQ==",
    active: true,
  },
  {
    id: "r-2",
    thumbnail: reel2,
    url: "https://www.instagram.com/reel/Dbx3mbUy0QC/?stkn=MXJnOGwweWpxYW90Zw==",
    active: true,
  },
  {
    id: "r-3",
    thumbnail: reel3,
    url: "https://www.instagram.com/reel/DZCA_5LBYUk/?stkn=MWs2Z25ndGR1eWc1ZA==",
    active: true,
  },
  {
    id: "r-4",
    thumbnail: reel4,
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
  const q = query.trim();
  const pool = activeProducts();

  // Category filter (applied independently of search)
  const filtered = categorySlug
    ? pool.filter((p) => {
        const cat = getCategoryById(p.categoryId);
        return cat?.slug === categorySlug;
      })
    : pool;

  // No search query — return everything matching the category
  if (!q) return filtered;

  // Score and rank
  const scored = filtered
    .map((p) => {
      const cat = getCategoryById(p.categoryId);
      const score = calculateRelevanceScore(q, [
        { value: p.name, weight: 1.5 },
        { value: cat?.name ?? "", weight: 1.2 },
        { value: p.shortDescription, weight: 1.0 },
        { value: p.detailedDescription ?? "", weight: 0.7 },
      ]);
      return { product: p, score };
    })
    .filter((entry) => entry.score >= SEARCH_THRESHOLD)
    .sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.product);
}

/**
 * Prototype product definitions used by the admin "Seed" button to populate the
 * live Supabase database. The `categoryName` field is matched against the
 * categories table at seed time. Image paths here are bundled Vite assets used
 * for local preview; they are stored as string paths in the DB `images` column.
 */
export const prototypeProducts = [
  {
    id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    slug: "bone-china-tea-set",
    name: "Bone China Tea Set",
    categoryName: "Hotelware",
    shortDescription:
      "Premium bone china tea set with teapot, cups and saucers for luxury hotel room service and fine dining.",
    detailedDescription:
      "An elegant bone china tea set designed for hotel in-room dining and restaurant table service. Includes a teapot, cups, saucers and a sugar bowl with a refined gold-rim finish. Chip-resistant and suitable for commercial dishwashers.",
    specifications:
      "Material: bone china\nFinish: gold rim\nSet: teapot, 6 cups & saucers, sugar bowl\nDishwasher safe: yes",
    images: ["/assets/products/bone-china-tea-set.jpg"],
  },
  {
    id: "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "stainless-steel-room-service-tray",
    name: "Stainless Steel Room Service Tray",
    categoryName: "Hotelware",
    shortDescription:
      "Polished stainless steel room service tray with cloche cover for hotel guest-room food delivery.",
    detailedDescription:
      "A premium room service tray with a mirror-polished cloche cover. Designed for hotel room dining, this tray features ergonomic handles and a non-slip base. Available in multiple sizes to suit different service standards.",
    specifications:
      "Material: 18/10 stainless steel\nFinish: mirror polish\nCloche: included\nSizes: available on request",
    images: ["/assets/products/room-service-tray.jpg"],
  },
  {
    id: "2b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "porcelain-dinner-plate-set",
    name: "Porcelain Dinner Plate Set",
    categoryName: "Dinnerware",
    shortDescription:
      "Reinforced white porcelain dinner plates for high-turnover restaurant and banquet service.",
    detailedDescription:
      "Commercial-grade porcelain dinner plates with a rolled edge profile for chip resistance. The glazed white finish is suitable for commercial dishwashers and maintains its appearance over thousands of cycles. Available in 10″ and 12″ diameters.",
    specifications:
      "Material: porcelain\nFinish: glazed white\nDiameters: 10″, 12″\nPack size: on request",
    images: ["/assets/products/dinner-plate-set.jpg"],
  },
  {
    id: "3b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "ceramic-soup-bowl-collection",
    name: "Ceramic Soup Bowl Collection",
    categoryName: "Dinnerware",
    shortDescription:
      "Stackable ceramic soup bowls in multiple sizes for restaurant, buffet and banquet use.",
    detailedDescription:
      "A versatile collection of ceramic soup bowls designed for commercial hospitality settings. The stackable design saves storage space, while the heavy-duty construction withstands daily commercial use. Available in 12 oz and 16 oz capacities.",
    specifications:
      "Material: ceramic\nFinish: glazed white\nCapacity: 12 oz, 16 oz\nStackable: yes",
    images: ["/assets/products/soup-bowl-collection.jpg"],
  },
  {
    id: "4b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "rectangular-chafing-dish",
    name: "Rectangular Chafing Dish",
    categoryName: "Serveware",
    shortDescription:
      "Stainless steel chafing dish with roll-top lid and fuel holders for buffet and banquet food holding.",
    detailedDescription:
      "A commercial-grade rectangular chafing dish with a roll-top lid for elegant buffet service. Features dual fuel holders, a removable water pan and food pan, and a sturdy folding frame. Ideal for breakfast buffets, banquet halls and outdoor catering setups.",
    specifications:
      "Material: stainless steel\nCapacity: 9L / full-size GN pan\nLid: roll-top\nFuel holders: 2",
    images: ["/assets/products/chafing-dish.jpg"],
  },
  {
    id: "5b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "stainless-steel-serving-platter",
    name: "Stainless Steel Serving Platter",
    categoryName: "Serveware",
    shortDescription:
      "Large oval serving platter in mirror-polished stainless steel for buffet displays and table service.",
    detailedDescription:
      "A premium oval serving platter in mirror-polished 18/10 stainless steel. The generous surface area suits main course presentations, appetiser displays and carving stations. The rolled rim provides strength and an elegant finish.",
    specifications:
      "Material: 18/10 stainless steel\nFinish: mirror polish\nShape: oval\nSizes: available on request",
    images: ["/assets/products/serving-platter.jpg"],
  },
  {
    id: "6b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "commercial-stainless-steel-stockpot",
    name: "Commercial Stainless Steel Stockpot",
    categoryName: "Kitchenware",
    shortDescription:
      "Heavy-duty stainless steel stockpot with encapsulated base for commercial kitchen use.",
    detailedDescription:
      "A professional-grade stockpot designed for high-volume commercial kitchens. The tri-ply encapsulated base ensures even heat distribution, while the riveted handles and tight-fitting lid make it suitable for soups, stocks and large-batch cooking.",
    specifications:
      "Material: 18/10 stainless steel\nBase: tri-ply encapsulated\nCapacity: 20L, 40L, 60L\nInduction compatible: yes",
    images: ["/assets/products/stockpot.jpg"],
  },
  {
    id: "7b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    slug: "professional-chefs-knife-set",
    name: "Professional Chef's Knife Set",
    categoryName: "Kitchenware",
    shortDescription:
      "High-carbon stainless steel chef's knife set for professional kitchen preparation.",
    detailedDescription:
      "A comprehensive set of professional chef's knives forged from high-carbon stainless steel. Includes a chef's knife, santoku, bread knife, utility knife, paring knife and honing steel. Ergonomic handles provide comfort during extended use.",
    specifications:
      "Material: high-carbon stainless steel\nHandle: ergonomic composite\nSet: 6 knives + honing steel\nBlock: optional",
    images: ["/assets/products/chefs-knife-set.jpg"],
  },
];

export const whatsappUrl = (message?: string) =>
  `https://wa.me/${siteSettings.whatsapp}${
    message ? `?text=${encodeURIComponent(message)}` : ""
  }`;
