import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductImageManager } from "@/components/admin/product-image-manager";
import { SiteSettingsManager } from "@/components/admin/site-settings-manager";
import { TestimonialManager } from "@/components/admin/testimonial-manager";
import { DemoBanner } from "@/components/admin/demo-banner";
import { useDemoMode } from "@/lib/demo-mode-context";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import {
  deleteProductImages,
  uploadCategoryImage,
  deleteCategoryImage,
  isStoragePath,
  ALLOWED_IMAGE_TYPES,
  validateImageFile,
  useResolvedImageUrls,
} from "@/lib/product-images";

type Product = Tables<"products">;
type Category = Tables<"categories">;
type Enquiry = Tables<"enquiries">;

type ProductForm = {
  name: string;
  short_description: string;
  detailed_description: string;
  specifications: string;
  category_id: string;
  images: string[];
  active: boolean;
  featured: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  short_description: "",
  detailed_description: "",
  specifications: "",
  category_id: "",
  images: [],
  active: true,
  featured: false,
};

type AdminSearch = { enquiry?: string | undefined };

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: Record<string, unknown>): AdminSearch => ({
    enquiry: typeof search["enquiry"] === "string" ? (search["enquiry"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin — Velora Hospitality" },
      {
        name: "description",
        content: "Protected administration area for the Velora Hospitality website.",
      },
      { property: "og:title", content: "Admin — Velora Hospitality" },
      {
        property: "og:description",
        content: "Protected administration area for the Velora Hospitality website.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function makeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function toForm(product: Product): ProductForm {
  return {
    name: product.name,
    short_description: product.short_description,
    detailed_description: product.detailed_description ?? "",
    specifications: product.specifications ?? "",
    category_id: product.category_id ?? "",
    images: product.images ? [...product.images] : [],
    active: product.active,
    featured: product.featured,
  };
}

function AdminPage() {
  const navigate = useNavigate();
  const { enquiry: enquiryId } = Route.useSearch();
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Data state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  // Demo context
  const { isDemoMode, demoState, setDemoProducts, setDemoCategories, setDemoEnquiries, exitDemoMode } = useDemoMode();

  // Loading & UI state
  const [enquiriesLoading, setEnquiriesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Filters state
  const [searchFilter, setSearchFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  // Tabs & Dialog state
  const [activeTab, setActiveTab] = useState<string>(enquiryId ? "enquiries" : "products");
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  // Product form state
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Category form state
  const [catForm, setCatForm] = useState<{ name: string; image_url: string; active: boolean }>({
    name: "",
    image_url: "",
    active: true,
  });
  const [catEditingId, setCatEditingId] = useState<string | null>(null);
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [catSaving, setCatSaving] = useState(false);
  const [catMessage, setCatMessage] = useState<string | null>(null);
  const [catUploading, setCatUploading] = useState(false);
  const catOriginalImageRef = useRef<string>("");
  const catFileInputRef = useRef<HTMLInputElement>(null);

  // Resolve category image for preview when it's a storage path
  const catPreviewUrls = useResolvedImageUrls(catForm.image_url ? [catForm.image_url] : []);
  const catPreviewUrl = catForm.image_url
    ? isStoragePath(catForm.image_url)
      ? (catPreviewUrls[0] ?? null)
      : catForm.image_url
    : null;

  // Track the original images when editing so we can clean up removed ones on save
  const originalImagesRef = useRef<string[]>([]);

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product.name])),
    [products],
  );

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enq) => {
      if (searchFilter) {
        const lowerSearch = searchFilter.toLowerCase();
        const matchName = enq.customer_name.toLowerCase().includes(lowerSearch);
        const matchPhone = enq.phone.toLowerCase().includes(lowerSearch);
        if (!matchName && !matchPhone) return false;
      }
      if (statusFilter !== "All" && enq.status !== statusFilter) return false;
      if (dateFilter) {
        const enqDate = new Date(enq.submitted_at).toISOString().split("T")[0];
        if (enqDate !== dateFilter) return false;
      }
      return true;
    });
  }, [enquiries, searchFilter, statusFilter, dateFilter]);

  async function loadData() {
    if (isDemoMode && demoState) {
      setProducts(demoState.products as Product[]);
      setCategories(demoState.categories as Category[]);
      setEnquiries(demoState.enquiries as Enquiry[]);
      setEnquiriesLoading(false);
      return;
    }

    const [
      { data: productData, error: productError },
      { data: categoryData, error: categoryError },
      { data: enquiryData, error: enquiryError },
    ] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase
        .from("enquiries")
        .select(
          "id, customer_name, business_name, phone, email, product_id, quantity, requirement, status, submitted_at, updated_at, internal_notes",
        )
        .order("submitted_at", { ascending: false }),
    ]);

    if (productError || categoryError) {
      setMessage("Could not load products. Please try again.");
    } else {
      setProducts(productData ?? []);
      setCategories(categoryData ?? []);
    }

    if (!enquiryError) {
      setEnquiries(enquiryData ?? []);
    }
    setEnquiriesLoading(false);
  }

  useEffect(() => {
    let mounted = true;

    if (!isDemoMode) {
      supabase.auth.getUser().then(({ data }) => {
        if (mounted) setAdminEmail(data.user?.email ?? null);
      });
    } else {
      setAdminEmail("Demo User");
    }

    loadData().finally(() => {
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Keep local state in sync with the demo sandbox.
  // When any demo setter (setDemoProducts, setDemoCategories, etc.) fires,
  // the context re-derives demoState and this effect pushes the new data
  // into the component's local state so the UI updates immediately.
  useEffect(() => {
    if (isDemoMode && demoState) {
      setProducts(demoState.products as Product[]);
      setCategories(demoState.categories as Category[]);
      setEnquiries(demoState.enquiries as Enquiry[]);
      setLoading(false);
      setEnquiriesLoading(false);
    }
  }, [isDemoMode, demoState]);

  // Handle deep-link opening for enquiries once data is loaded
  useEffect(() => {
    if (enquiryId && !enquiriesLoading && enquiries.length > 0 && !selectedEnquiry) {
      const match = enquiries.find((e) => e.id === enquiryId);
      if (match) {
        setSelectedEnquiry(match);
        setActiveTab("enquiries");
      }
    }
  }, [enquiryId, enquiriesLoading, enquiries, selectedEnquiry]);

  // ── Product CRUD helpers ──

  function openNewProduct() {
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setMessage(null);
    setFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("product-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function closeForm() {
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setFormOpen(false);
    setMessage(null);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    const formData = toForm(product);
    setForm(formData);
    originalImagesRef.current = [...product.images];
    setMessage(null);
    setFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("product-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim() || !form.short_description.trim()) {
      setMessage("Product name and short description are required.");
      return;
    }

    setSaving(true);
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      slug: makeSlug(form.name),
      short_description: form.short_description.trim(),
      detailed_description: form.detailed_description.trim() || null,
      specifications: form.specifications.trim() || null,
      category_id: form.category_id || null,
      images: form.images,
      active: form.active,
      featured: form.featured,
      updated_at: new Date().toISOString(),
    };

    if (isDemoMode) {
      if (editingId) {
        setDemoProducts((prev) =>
          prev.map((p) => (p.id === editingId ? { ...p, ...payload } : p))
        );
      } else {
        const newProduct = {
          ...payload,
          id: `demo-product-${Date.now()}`,
          created_at: new Date().toISOString(),
        } as Product;
        setDemoProducts((prev) => [newProduct, ...prev]);
      }
      setSaving(false);
    } else {
      const result = editingId
        ? await supabase.from("products").update(payload).eq("id", editingId)
        : await supabase.from("products").insert(payload);

      setSaving(false);

      if (result.error) {
        setMessage(result.error.message);
        return;
      }
    }

    // Clean up storage for images that were removed during editing
    if (editingId && !isDemoMode) {
      const removedImages = originalImagesRef.current.filter((img) => !form.images.includes(img));
      if (removedImages.length > 0) {
        deleteProductImages(removedImages).catch(() => {
          /* best-effort cleanup */
        });
      }
    }

    if (!isDemoMode) await loadData();
    setMessage(editingId ? "Product updated." : "Product added.");
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setFormOpen(false);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    if (isDemoMode) {
      setDemoProducts((prev) => prev.filter((p) => p.id !== product.id));
    } else {
      const { error } = await supabase.from("products").delete().eq("id", product.id);
      if (error) {
        setMessage(error.message);
        return;
      }
    }

    // Clean up associated storage images
    if (product.images.length > 0 && !isDemoMode) {
      deleteProductImages(product.images).catch(() => {
        /* best-effort cleanup */
      });
    }

    if (editingId === product.id) closeForm();
    if (!isDemoMode) await loadData();
    setMessage("Product deleted.");
  }

  // ── Category CRUD helpers ──

  function openNewCategory() {
    setCatEditingId(null);
    setCatForm({ name: "", image_url: "", active: true });
    catOriginalImageRef.current = "";
    setCatMessage(null);
    setCatFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("category-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function closeCatForm() {
    setCatEditingId(null);
    setCatForm({ name: "", image_url: "", active: true });
    catOriginalImageRef.current = "";
    setCatFormOpen(false);
    setCatMessage(null);
  }

  function startCatEdit(category: Category) {
    setCatEditingId(category.id);
    setCatForm({
      name: category.name,
      image_url: category.image_url ?? "",
      active: category.active,
    });
    catOriginalImageRef.current = category.image_url ?? "";
    setCatMessage(null);
    setCatFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("category-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function handleCatImageUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setCatMessage(problem);
      return;
    }

    setCatUploading(true);
    setCatMessage(null);
    try {
      let path: string;
      if (isDemoMode) {
        // Mock upload in demo mode by generating an object URL
        path = URL.createObjectURL(file);
      } else {
        path = await uploadCategoryImage(file, catForm.name ? makeSlug(catForm.name) : "misc");
        // If there was a previous storage image, queue it for cleanup
        if (catForm.image_url && isStoragePath(catForm.image_url)) {
          deleteCategoryImage(catForm.image_url).catch(() => {
            /* best-effort */
          });
        }
      }
      setCatForm({ ...catForm, image_url: path });
    } catch (err) {
      setCatMessage(err instanceof Error ? err.message : "Image upload failed.");
    }
    setCatUploading(false);
    if (catFileInputRef.current) catFileInputRef.current.value = "";
  }

  function removeCatImage() {
    setCatForm({ ...catForm, image_url: "" });
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!catForm.name.trim()) {
      setCatMessage("Category name is required.");
      return;
    }

    setCatSaving(true);
    setCatMessage(null);

    const payload = {
      name: catForm.name.trim(),
      slug: makeSlug(catForm.name),
      image_url: catForm.image_url.trim() || null,
      active: catForm.active,
      updated_at: new Date().toISOString(),
    };

    if (isDemoMode) {
      if (catEditingId) {
        setDemoCategories((prev) =>
          prev.map((c) => (c.id === catEditingId ? { ...c, ...payload } : c))
        );
      } else {
        const newCategory = {
          ...payload,
          id: `demo-category-${Date.now()}`,
          created_at: new Date().toISOString(),
        } as Category;
        setDemoCategories((prev) => [...prev, newCategory]);
      }
      setCatSaving(false);
    } else {
      const result = catEditingId
        ? await supabase.from("categories").update(payload).eq("id", catEditingId)
        : await supabase.from("categories").insert(payload);

      setCatSaving(false);

      if (result.error) {
        setCatMessage(result.error.message);
        return;
      }
    }

    // Clean up original storage image if it was removed or replaced
    if (
      !isDemoMode &&
      catEditingId &&
      catOriginalImageRef.current &&
      catOriginalImageRef.current !== catForm.image_url
    ) {
      deleteCategoryImage(catOriginalImageRef.current).catch(() => {
        /* best-effort */
      });
    }

    if (!isDemoMode) await loadData();
    setCatMessage(catEditingId ? "Category updated." : "Category added.");
    closeCatForm();
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete category "${category.name}"? This cannot be undone.`)) return;

    const inUseCount = products.filter((p) => p.category_id === category.id).length;
    if (inUseCount > 0) {
      setCatMessage(
        `Cannot delete "${category.name}" because it is assigned to ${inUseCount} product(s). Please reassign or delete them first.`,
      );
      return;
    }

    if (isDemoMode) {
      setDemoCategories((prev) => prev.filter((c) => c.id !== category.id));
    } else {
      const { error } = await supabase.from("categories").delete().eq("id", category.id);
      if (error) {
        setCatMessage(error.message);
        return;
      }
    }

    // Clean up storage image
    if (!isDemoMode && category.image_url && isStoragePath(category.image_url)) {
      deleteCategoryImage(category.image_url).catch(() => {
        /* best-effort */
      });
    }

    if (catEditingId === category.id) closeCatForm();
    if (!isDemoMode) await loadData();
    setCatMessage("Category deleted.");
  }

  // ── Other helpers ──

  async function updateEnquiryStatus(id: string, newStatus: string) {
    setUpdatingStatus(true);
    
    if (isDemoMode) {
      setDemoEnquiries((prev) => 
        prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
      );
      setUpdatingStatus(false);
    } else {
      const { error } = await supabase.from("enquiries").update({ status: newStatus }).eq("id", id);
      setUpdatingStatus(false);

      if (error) {
        alert("Failed to update status: " + error.message);
        return;
      }
    }

    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e)));
    if (selectedEnquiry && selectedEnquiry.id === id) {
      setSelectedEnquiry({ ...selectedEnquiry, status: newStatus });
    }
  }

  async function handleSignOut() {
    // Clear the portfolio explicit-auth flag so the login form is shown again.
    try { sessionStorage.removeItem("admin_explicit_auth"); } catch { /* SSR / restricted */ }
    if (isDemoMode) {
      exitDemoMode();
    } else {
      await supabase.auth.signOut();
    }
    navigate({ to: "/auth", replace: true });
  }

  const showForm = formOpen;

  return (
    <>
      {isDemoMode && <DemoBanner />}
      <PageHeader eyebrow="Admin" title="Administration" description="Signed-in staff area." />

      <main className="container-page py-10 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            {adminEmail ? `Signed in as ${adminEmail}.` : "Signed in."}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 w-full justify-start overflow-x-auto">
            <TabsTrigger value="products" className="min-w-[120px]">
              Products
            </TabsTrigger>
            <TabsTrigger value="categories" className="min-w-[120px]">
              Categories
            </TabsTrigger>
            <TabsTrigger value="enquiries" className="min-w-[120px]">
              Enquiries
            </TabsTrigger>
            <TabsTrigger value="testimonials" className="min-w-[120px]">
              Testimonials
            </TabsTrigger>
            <TabsTrigger value="settings" className="min-w-[120px]">
              Site Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="enquiries" className="space-y-8 outline-none">
            {/* ── Enquiries ── */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-semibold tracking-tight">Enquiries</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  All submitted quote requests, newest first.
                </p>
              </div>

              <div className="mt-6 overflow-x-auto rounded-md border border-border">
                {enquiriesLoading ? (
                  <p className="p-5 text-sm text-muted-foreground">Loading enquiries…</p>
                ) : enquiries.length === 0 ? (
                  <div className="p-5 text-sm text-muted-foreground">
                    No enquiries yet. They will appear here after a customer submits the quote form.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center bg-muted/10">
                      <input
                        type="text"
                        placeholder="Search name or phone..."
                        className="flex h-9 w-full sm:max-w-xs rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        value={searchFilter}
                        onChange={(e) => setSearchFilter(e.target.value)}
                      />
                      <input
                        type="date"
                        className="flex h-9 w-full sm:max-w-[160px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                      />
                      <select
                        className="flex h-9 w-full sm:max-w-[160px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <option value="All">All Statuses</option>
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Closed">Closed</option>
                      </select>
                      {(searchFilter || statusFilter !== "All" || dateFilter) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSearchFilter("");
                            setStatusFilter("All");
                            setDateFilter("");
                          }}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          Clear filters
                        </Button>
                      )}
                    </div>
                    {filteredEnquiries.length === 0 ? (
                      <div className="p-8 text-center text-sm text-muted-foreground">
                        No enquiries match your filters.
                      </div>
                    ) : (
                      <table className="w-full min-w-[860px] text-left text-sm">
                        <thead className="border-b border-border bg-muted/30">
                          <tr>
                            <th className="px-4 py-3 font-medium">Customer</th>
                            <th className="px-4 py-3 font-medium">Contact</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 font-medium">Submitted</th>
                            <th className="px-4 py-3 font-medium"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEnquiries.map((enq) => {
                            const isHighlighted = enq.id === enquiryId;
                            return (
                              <tr
                                key={enq.id}
                                id={`enquiry-row-${enq.id}`}
                                className={[
                                  "border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors duration-200",
                                  isHighlighted ? "bg-amber-50/50" : "",
                                ].join(" ")}
                                onClick={() => setSelectedEnquiry(enq)}
                              >
                                <td className="px-4 py-4">
                                  <p className="font-medium">{enq.customer_name}</p>
                                  {enq.business_name && (
                                    <p className="text-xs text-muted-foreground">
                                      {enq.business_name}
                                    </p>
                                  )}
                                </td>
                                <td className="px-4 py-4 text-muted-foreground">
                                  <p>{enq.phone}</p>
                                  <p className="text-xs">{enq.email}</p>
                                </td>
                                <td className="px-4 py-4">
                                  <span className="inline-flex items-center rounded-full border border-border px-2 py-0.5 text-xs capitalize">
                                    {enq.status}
                                  </span>
                                </td>
                                <td className="px-4 py-4 text-muted-foreground">
                                  {new Date(enq.submitted_at).toLocaleString("en-IN", {
                                    timeZone: "Asia/Kolkata",
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })}
                                </td>
                                <td className="px-4 py-4 text-right">
                                  <Button type="button" variant="ghost" size="sm">
                                    View
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-8 outline-none">
            {/* ── Products ── */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Products</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add and maintain the products shown in the public catalogue.
                  </p>
                </div>
                {!showForm && (
                  <div className="flex flex-col gap-2 sm:flex-row w-full sm:w-auto">
                    <Button type="button" onClick={openNewProduct} className="w-full sm:w-auto">
                      Add product
                    </Button>
                  </div>
                )}
              </div>

              {message && (
                <div className="mt-5 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                  {message}
                </div>
              )}

              <div className="mt-8 overflow-x-auto rounded-md border border-border">
                {loading ? (
                  <p className="p-5 text-sm text-muted-foreground">Loading products…</p>
                ) : products.length === 0 ? (
                  <div className="p-5 text-sm text-muted-foreground">
                    No products yet. Click Add product to create your first product.
                  </div>
                ) : (
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/30">
                      <tr>
                        <th className="px-4 py-3 font-medium">Product</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id} className="border-b border-border last:border-0">
                          <td className="px-4 py-4 font-medium">{product.name}</td>
                          <td className="px-4 py-4 text-muted-foreground">
                            {product.category_id
                              ? (categoryMap.get(product.category_id) ?? "—")
                              : "Uncategorised"}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startEdit(product)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => deleteProduct(product)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {showForm && (
              <form
                id="product-form"
                onSubmit={saveProduct}
                className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {editingId ? "Edit product" : "New product"}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                      {editingId ? "Update product" : "Add a product"}
                    </h2>
                  </div>
                  {editingId && (
                    <Button type="button" variant="ghost" onClick={closeForm}>
                      Cancel edit
                    </Button>
                  )}
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Product name *
                    <input
                      className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      placeholder="e.g. Stainless Steel Chafing Dish"
                      required
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Category
                    <select
                      className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.category_id}
                      onChange={(event) => setForm({ ...form, category_id: event.target.value })}
                    >
                      <option value="">Uncategorised</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-medium sm:col-span-2">
                    Short description *
                    <input
                      className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.short_description}
                      onChange={(event) =>
                        setForm({ ...form, short_description: event.target.value })
                      }
                      placeholder="A concise description for catalogue cards"
                      required
                    />
                  </label>

                  <label className="text-sm font-medium sm:col-span-2">
                    Detailed description
                    <textarea
                      className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.detailed_description}
                      onChange={(event) =>
                        setForm({ ...form, detailed_description: event.target.value })
                      }
                      placeholder="Optional product details"
                    />
                  </label>

                  <label className="text-sm font-medium sm:col-span-2">
                    Specifications
                    <textarea
                      className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.specifications}
                      onChange={(event) => setForm({ ...form, specifications: event.target.value })}
                      placeholder="Optional sizes, materials, finishes, etc."
                    />
                  </label>

                  <ProductImageManager
                    values={form.images}
                    folder={form.name ? makeSlug(form.name) : "new-product"}
                    onChange={(next) => setForm({ ...form, images: next })}
                    onUploadingChange={setUploading}
                  />
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button type="submit" disabled={saving || uploading} className="w-full sm:w-auto">
                    {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeForm}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </TabsContent>

          <TabsContent value="categories" className="space-y-8 outline-none">
            {/* ── Categories ── */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Manage the product categories used in the public catalogue.
                  </p>
                </div>
                {!catFormOpen && (
                  <Button type="button" onClick={openNewCategory} className="w-full sm:w-auto">
                    Add category
                  </Button>
                )}
              </div>

              {catMessage && (
                <div className="mt-5 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
                  {catMessage}
                </div>
              )}

              <div className="mt-8 overflow-x-auto rounded-md border border-border">
                {loading ? (
                  <p className="p-5 text-sm text-muted-foreground">Loading categories…</p>
                ) : categories.length === 0 ? (
                  <div className="p-5 text-sm text-muted-foreground">
                    No categories yet. Click Add category to create one.
                  </div>
                ) : (
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="border-b border-border bg-muted/30">
                      <tr>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Slug</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr key={cat.id} className="border-b border-border last:border-0">
                          <td className="px-4 py-4 font-medium">{cat.name}</td>
                          <td className="px-4 py-4 text-muted-foreground">{cat.slug}</td>
                          <td className="px-4 py-4 text-muted-foreground">
                            {cat.active ? "Active" : "Inactive"}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => startCatEdit(cat)}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => deleteCategory(cat)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {catFormOpen && (
              <form
                id="category-form"
                onSubmit={saveCategory}
                className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                      {catEditingId ? "Edit category" : "New category"}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                      {catEditingId ? "Update category" : "Add a category"}
                    </h2>
                  </div>
                  {catEditingId && (
                    <Button type="button" variant="ghost" onClick={closeCatForm}>
                      Cancel edit
                    </Button>
                  )}
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Category name *
                    <input
                      className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      placeholder="e.g. Tableware"
                      required
                    />
                  </label>

                  <div className="text-sm font-medium sm:col-span-2">
                    <p>Category image</p>
                    <p className="mt-1 text-xs font-normal text-muted-foreground">
                      JPG, PNG, WebP or AVIF up to 5 MB.
                    </p>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        ref={catFileInputRef}
                        type="file"
                        accept={ALLOWED_IMAGE_TYPES.join(",")}
                        onChange={(event) => handleCatImageUpload(event.target.files)}
                        className="block w-full min-w-0 cursor-pointer rounded-md border border-input bg-background p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
                      />
                      {catUploading && (
                        <span className="text-xs text-muted-foreground">Uploading…</span>
                      )}
                    </div>

                    {catPreviewUrl ? (
                      <div className="mt-4 inline-flex flex-col overflow-hidden rounded-md border border-border bg-background">
                        <div className="relative aspect-[4/3] w-48 bg-muted">
                          <img
                            src={catPreviewUrl}
                            alt="Category image preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex gap-1.5 p-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={removeCatImage}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 rounded-md border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                        No image yet. The category card will use a default placeholder.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-6">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={catForm.active}
                      onChange={(e) => setCatForm({ ...catForm, active: e.target.checked })}
                    />
                    Active
                  </label>
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button
                    type="submit"
                    disabled={catSaving || catUploading}
                    className="w-full sm:w-auto"
                  >
                    {catSaving ? "Saving…" : catEditingId ? "Save changes" : "Add category"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeCatForm}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </TabsContent>

          <TabsContent value="testimonials" className="space-y-8 outline-none">
            <TestimonialManager />
          </TabsContent>

          <TabsContent value="settings" className="space-y-8 outline-none">
            <SiteSettingsManager />
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!selectedEnquiry} onOpenChange={(open) => !open && setSelectedEnquiry(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedEnquiry && (
            <>
              <DialogHeader>
                <DialogTitle>Enquiry Details</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-2 gap-4 border-b border-border pb-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Customer</p>
                    <p className="mt-1 font-medium">{selectedEnquiry.customer_name}</p>
                    {selectedEnquiry.business_name && (
                      <p className="text-sm text-muted-foreground">
                        {selectedEnquiry.business_name}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Contact</p>
                    <p className="mt-1 text-sm">{selectedEnquiry.phone}</p>
                    <p className="text-sm text-muted-foreground">{selectedEnquiry.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b border-border pb-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Submitted</p>
                    <p className="mt-1 text-sm">
                      {new Date(selectedEnquiry.submitted_at).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Status</p>
                    <select
                      className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      value={selectedEnquiry.status}
                      disabled={updatingStatus}
                      onChange={(e) => updateEnquiryStatus(selectedEnquiry.id, e.target.value)}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                {(selectedEnquiry.product_id || selectedEnquiry.quantity) && (
                  <div className="grid grid-cols-2 gap-4 border-b border-border pb-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Product</p>
                      <p className="mt-1 text-sm">
                        {selectedEnquiry.product_id && productMap.get(selectedEnquiry.product_id)
                          ? productMap.get(selectedEnquiry.product_id)
                          : selectedEnquiry.product_id
                            ? "Unknown Product"
                            : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Quantity</p>
                      <p className="mt-1 text-sm">{selectedEnquiry.quantity || "—"}</p>
                    </div>
                  </div>
                )}

                {selectedEnquiry.requirement && (
                  <div className="border-b border-border pb-4">
                    <p className="text-sm font-medium text-muted-foreground">Requirement</p>
                    <div className="mt-1 rounded-md bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                      {selectedEnquiry.requirement}
                    </div>
                  </div>
                )}

                {selectedEnquiry.internal_notes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Internal Notes</p>
                    <div className="mt-1 rounded-md bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                      {selectedEnquiry.internal_notes}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
