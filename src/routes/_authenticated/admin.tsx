import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductImageManager } from "@/components/admin/product-image-manager";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { deleteProductImages } from "@/lib/product-images";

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
      { title: "Admin — Gauge16 Hotelwares" },
      {
        name: "description",
        content: "Protected administration area for the Gauge16 Hotelwares website.",
      },
      { property: "og:title", content: "Admin — Gauge16 Hotelwares" },
      {
        property: "og:description",
        content: "Protected administration area for the Gauge16 Hotelwares website.",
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

  // Form state
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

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
    const [
      { data: productData, error: productError },
      { data: categoryData, error: categoryError },
      { data: enquiryData, error: enquiryError },
    ] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase
        .from("enquiries")
        .select("id, customer_name, business_name, phone, email, product_id, quantity, requirement, status, submitted_at, updated_at, internal_notes")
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

    supabase.auth.getUser().then(({ data }) => {
      if (mounted) setAdminEmail(data.user?.email ?? null);
    });

    loadData().finally(() => {
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Handle deep-link opening for enquiries once data is loaded
  useEffect(() => {
    if (enquiryId && !enquiriesLoading && enquiries.length > 0 && !selectedEnquiry) {
      const match = enquiries.find(e => e.id === enquiryId);
      if (match) {
        setSelectedEnquiry(match);
        setActiveTab("enquiries");
      }
    }
  }, [enquiryId, enquiriesLoading, enquiries, selectedEnquiry]);

  function openNewProduct() {
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setMessage(null);
    setFormOpen(true);
    window.setTimeout(() => {
      document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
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
      document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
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

    const result = editingId
      ? await supabase.from("products").update(payload).eq("id", editingId)
      : await supabase.from("products").insert(payload);

    setSaving(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    // Clean up storage for images that were removed during editing
    if (editingId) {
      const removedImages = originalImagesRef.current.filter(
        (img) => !form.images.includes(img),
      );
      if (removedImages.length > 0) {
        deleteProductImages(removedImages).catch(() => {
          /* best-effort cleanup */
        });
      }
    }

    await loadData();
    setMessage(editingId ? "Product updated." : "Product added.");
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setFormOpen(false);
  }

  async function updateEnquiryStatus(id: string, newStatus: string) {
    setUpdatingStatus(true);
    const { error } = await supabase.from("enquiries").update({ status: newStatus }).eq("id", id);
    setUpdatingStatus(false);

    if (error) {
      alert("Failed to update status: " + error.message);
      return;
    }

    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e)));
    if (selectedEnquiry && selectedEnquiry.id === id) {
      setSelectedEnquiry({ ...selectedEnquiry, status: newStatus });
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      setMessage(error.message);
      return;
    }

    // Clean up associated storage images
    if (product.images.length > 0) {
      deleteProductImages(product.images).catch(() => {
        /* best-effort cleanup */
      });
    }

    if (editingId === product.id) closeForm();
    await loadData();
    setMessage("Product deleted.");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const showForm = formOpen;

  return (
    <>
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
            <TabsTrigger value="enquiries" className="min-w-[120px]">Enquiries</TabsTrigger>
            <TabsTrigger value="products" className="min-w-[120px]">Products</TabsTrigger>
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
                                <p className="text-xs text-muted-foreground">{enq.business_name}</p>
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
                  <Button type="button" onClick={openNewProduct} className="w-full sm:w-auto">
                    Add product
                  </Button>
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
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id} className="border-b border-border last:border-0">
                          <td className="px-4 py-4 font-medium">{product.name}</td>
                          <td className="px-4 py-4 text-muted-foreground">
                            {product.category_id ? categoryMap.get(product.category_id) ?? "—" : "Uncategorised"}
                          </td>
                          <td className="px-4 py-4 text-muted-foreground">
                            {product.active ? "Active" : "Inactive"}
                            {product.featured ? " · Featured" : ""}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              <Button type="button" variant="outline" size="sm" onClick={() => startEdit(product)}>
                                Edit
                              </Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => deleteProduct(product)}>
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
              <form id="product-form" onSubmit={saveProduct} className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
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
                      onChange={(event) => setForm({ ...form, short_description: event.target.value })}
                      placeholder="A concise description for catalogue cards"
                      required
                    />
                  </label>

                  <label className="text-sm font-medium sm:col-span-2">
                    Detailed description
                    <textarea
                      className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                      value={form.detailed_description}
                      onChange={(event) => setForm({ ...form, detailed_description: event.target.value })}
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

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-6">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(event) => setForm({ ...form, active: event.target.checked })}
                    />
                    Active
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                    />
                    Featured
                  </label>
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button type="submit" disabled={saving || uploading} className="w-full sm:w-auto">
                    {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
                  </Button>
                  <Button type="button" variant="outline" onClick={closeForm} className="w-full sm:w-auto">
                    Cancel
                  </Button>
                </div>
              </form>
            )}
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
                      <p className="text-sm text-muted-foreground">{selectedEnquiry.business_name}</p>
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
                          : selectedEnquiry.product_id ? "Unknown Product" : "—"}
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
