import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductImageManager } from "@/components/admin/product-image-manager";
import { PageHeader } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { deleteProductImages } from "@/lib/product-images";

type Product = Tables<"products">;
type Category = Tables<"categories">;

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

export const Route = createFileRoute("/_authenticated/admin")({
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
  const [email, setEmail] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Categories management (independent of product form state)
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", active: true });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryMessage, setCategoryMessage] = useState<string | null>(null);


  // Track the original images when editing so we can clean up removed ones on save
  const originalImagesRef = useRef<string[]>([]);

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  async function loadProducts() {
    const [{ data: productData, error: productError }, { data: categoryData, error: categoryError }] =
      await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("name"),
      ]);

    if (productError || categoryError) {
      setMessage("Could not load products. Please try again.");
      return;
    }

    setProducts(productData ?? []);
    setCategories(categoryData ?? []);
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (mounted) setEmail(data.user?.email ?? null);
    });

    loadProducts().finally(() => {
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  async function reloadCategories() {
    const { data } = await supabase.from("categories").select("*").order("name");
    setCategories(data ?? []);
  }

  function startEditCategory(category: Category) {
    setEditingCategoryId(category.id);
    setCategoryForm({ name: category.name, slug: category.slug, active: category.active });
    setCategoryMessage(null);
  }

  function resetCategoryForm() {
    setEditingCategoryId(null);
    setCategoryForm({ name: "", slug: "", active: true });
    setCategoryMessage(null);
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = categoryForm.name.trim();
    const slug = makeSlug(categoryForm.slug || categoryForm.name);

    if (!name || !slug) {
      setCategoryMessage("Category name and slug are required.");
      return;
    }

    const duplicate = categories.some(
      (category) => category.slug === slug && category.id !== editingCategoryId,
    );
    if (duplicate) {
      setCategoryMessage(`Another category already uses the slug "${slug}".`);
      return;
    }

    setSavingCategory(true);
    setCategoryMessage(null);

    const payload = { name, slug, active: categoryForm.active };
    const result = editingCategoryId
      ? await supabase.from("categories").update(payload).eq("id", editingCategoryId)
      : await supabase.from("categories").insert(payload);

    setSavingCategory(false);

    if (result.error) {
      setCategoryMessage(result.error.message);
      return;
    }

    await reloadCategories();
    setCategoryMessage(editingCategoryId ? "Category updated." : "Category added.");
    setEditingCategoryId(null);
    setCategoryForm({ name: "", slug: "", active: true });
  }

  async function toggleCategoryActive(category: Category) {
    const { error } = await supabase
      .from("categories")
      .update({ active: !category.active })
      .eq("id", category.id);
    if (error) {
      setCategoryMessage(error.message);
      return;
    }
    await reloadCategories();
    setCategoryMessage(`"${category.name}" is now ${category.active ? "inactive" : "active"}.`);
  }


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

    await loadProducts();
    setMessage(editingId ? "Product updated." : "Product added.");
    setEditingId(null);
    setForm(emptyForm);
    originalImagesRef.current = [];
    setFormOpen(false);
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
    await loadProducts();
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

      <main className="container-page py-10 sm:py-12">
        <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {email ? `Signed in as ${email}.` : "Signed in."}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Products</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add and maintain the products shown in the public catalogue.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link to="/enquiries">View enquiries</Link>
              </Button>
              {!showForm && (
                <Button type="button" onClick={openNewProduct} className="w-full sm:w-auto">
                  Add product
                </Button>
              )}
            </div>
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

        <section className="mt-8 rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">Categories</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage the categories used across the catalogue and the product form.
          </p>

          {categoryMessage && (
            <div className="mt-5 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
              {categoryMessage}
            </div>
          )}

          <div className="mt-6 overflow-x-auto rounded-md border border-border">
            {categories.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No categories yet.</p>
            ) : (
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-border bg-muted/30">
                  <tr>
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Slug</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-4 font-medium">{category.name}</td>
                      <td className="px-4 py-4 text-muted-foreground">{category.slug}</td>
                      <td className="px-4 py-4 text-muted-foreground">
                        {category.active ? "Active" : "Inactive"}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => startEditCategory(category)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => toggleCategoryActive(category)}
                          >
                            {category.active ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <form onSubmit={saveCategory} className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Category name *
              <input
                className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm((current) => ({
                    ...current,
                    name: event.target.value,
                    slug:
                      editingCategoryId || current.slug !== makeSlug(current.name)
                        ? current.slug
                        : makeSlug(event.target.value),
                  }))
                }
                placeholder="e.g. Buffet Ware"
                required
              />
            </label>

            <label className="text-sm font-medium">
              Slug *
              <input
                className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={categoryForm.slug}
                onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })}
                placeholder="buffet-ware"
                required
              />
            </label>

            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={categoryForm.active}
                onChange={(event) =>
                  setCategoryForm({ ...categoryForm, active: event.target.checked })
                }
              />
              Active
            </label>

            <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
              <Button type="submit" disabled={savingCategory} className="w-full sm:w-auto">
                {savingCategory
                  ? "Saving…"
                  : editingCategoryId
                    ? "Save changes"
                    : "Add category"}
              </Button>
              {editingCategoryId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetCategoryForm}
                  className="w-full sm:w-auto"
                >
                  Cancel edit
                </Button>
              )}
            </div>
          </form>
        </section>



        {showForm && (
          <form id="product-form" onSubmit={saveProduct} className="mt-8 rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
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

        <div className="mt-8 flex justify-end">
          <Button type="button" variant="outline" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
    </main>
    </>
  );
}
