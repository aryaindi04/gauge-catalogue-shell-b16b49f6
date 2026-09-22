/**
 * TEMPORARY placeholder photography for the About page gallery.
 * Presentation lives in `src/components/site/about-gallery.tsx` — replacing,
 * adding or removing entries here (later from the admin/CMS) requires no
 * changes to the carousel component.
 */
export interface AboutGalleryItem {
  id: string;
  label: string;
  note: string;
  /** Image URL/import; replace with verified Gauge16 photography later. */
  image?: string;
  active: boolean;
}

export const aboutGallery: AboutGalleryItem[] = [
  {
    id: "building",
    label: "Gauge16",
    note: "Headquarters",
    image: "/assets/gauge16-building.png",
    active: true,
  },
  {
    id: "tableware",
    label: "Tableware",
    note: "Crockery & Ceramics",
    image: "/assets/about-tableware.jpg",
    active: true,
  },
  {
    id: "finedining",
    label: "Fine Dining",
    note: "Restaurant Setting",
    image: "/assets/about-fine-dining.jpg",
    active: true,
  },
  {
    id: "kitchen",
    label: "Professional",
    note: "Kitchen Operations",
    image: "/assets/about-professional-kitchen.jpg",
    active: true,
  },
];

export const activeAboutGallery = () => aboutGallery.filter((item) => item.active);
