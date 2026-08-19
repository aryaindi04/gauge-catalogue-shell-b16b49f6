/**
 * TEMPORARY placeholder slots for the About page gallery.
 * Presentation lives in `src/components/site/about-gallery.tsx` — replacing,
 * adding or removing entries here (later from the admin/CMS) requires no
 * changes to the carousel component.
 */
export interface AboutGalleryItem {
  id: string;
  label: string;
  note: string;
  /** Image URL/import; empty while awaiting verified Gauge16 photography. */
  image?: string;
  active: boolean;
}

export const aboutGallery: AboutGalleryItem[] = [
  {
    id: "building",
    label: "Building / Store",
    note: "Exterior of the premises",
    active: true,
  },
  {
    id: "team",
    label: "Team / Group",
    note: "Team or group photograph",
    active: true,
  },
  {
    id: "showroom",
    label: "Showroom",
    note: "Display and product showroom",
    active: true,
  },
  {
    id: "fabrication",
    label: "Fabrication / Work",
    note: "Fabrication or work in progress",
    active: true,
  },
];

export const activeAboutGallery = () => aboutGallery.filter((item) => item.active);
