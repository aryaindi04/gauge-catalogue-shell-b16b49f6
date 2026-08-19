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
    label: "Building / Store",
    note: "Exterior of the premises",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    active: true,
  },
  {
    id: "team",
    label: "Team / Group",
    note: "Team or group photograph",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=80",
    active: true,
  },
  {
    id: "showroom",
    label: "Showroom",
    note: "Display and product showroom",
    image:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1600&q=80",
    active: true,
  },
  {
    id: "fabrication",
    label: "Fabrication / Work",
    note: "Fabrication or work in progress",
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80",
    active: true,
  },
];

export const activeAboutGallery = () => aboutGallery.filter((item) => item.active);
