import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type TestimonialRow = Tables<"testimonials">;

type TestimonialForm = {
  customer_name: string;
  business_name: string;
  testimonial: string;
  rating: string;
  active: boolean;
  featured: boolean;
};

const emptyForm: TestimonialForm = {
  customer_name: "",
  business_name: "",
  testimonial: "",
  rating: "",
  active: true,
  featured: false,
};

const inputClass =
  "mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring";

/**
 * Admin CRUD for public.testimonials. Self-contained so it does not affect
 * product, category, or enquiry behaviour on the admin page.
 */
export function TestimonialManager() {
  const [rows, setRows] = useState<TestimonialRow[]>([]);
  const [form, setForm] = useState<TestimonialForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load testimonials. Please try again.");
      return;
    }
    setRows(data ?? []);
  }

  useEffect(() => {
    void reload();
  }, []);

  function startEdit(row: TestimonialRow) {
    setEditingId(row.id);
    setForm({
      customer_name: row.customer_name,
      business_name: row.business_name ?? "",
      testimonial: row.testimonial,
      rating: row.rating == null ? "" : String(row.rating),
      active: row.active,
      featured: row.featured,
    });
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage(null);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const customerName = form.customer_name.trim();
    const text = form.testimonial.trim();
    if (!customerName || !text) {
      setMessage("Customer name and testimonial text are required.");
      return;
    }

    let rating: number | null = null;
    if (form.rating.trim()) {
      const parsed = Number(form.rating);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        setMessage("Rating must be a whole number between 1 and 5, or left blank.");
        return;
      }
      rating = parsed;
    }

    setSaving(true);
    setMessage(null);

    const payload = {
      customer_name: customerName,
      business_name: form.business_name.trim() || null,
      testimonial: text,
      rating,
      active: form.active,
      featured: form.featured,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("testimonials").update(payload).eq("id", editingId)
      : await supabase.from("testimonials").insert(payload);

    setSaving(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    await reload();
    setMessage(editingId ? "Testimonial updated." : "Testimonial added.");
    setEditingId(null);
    setForm(emptyForm);
  }

  async function toggleFlag(row: TestimonialRow, field: "active" | "featured") {
    const patch =
      field === "active"
        ? { active: !row.active, updated_at: new Date().toISOString() }
        : { featured: !row.featured, updated_at: new Date().toISOString() };

    const { error } = await supabase.from("testimonials").update(patch).eq("id", row.id);


    if (error) {
      setMessage(error.message);
      return;
    }
    await reload();
  }

  async function remove(row: TestimonialRow) {
    if (!window.confirm(`Delete the testimonial from "${row.customer_name}"?`)) return;

    const { error } = await supabase.from("testimonials").delete().eq("id", row.id);
    if (error) {
      setMessage(error.message);
      return;
    }
    if (editingId === row.id) resetForm();
    await reload();
    setMessage("Testimonial deleted.");
  }

  return (
    <section className="mt-8 rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">Testimonials</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Only active testimonials appear on the website. Featured entries are shown first.
      </p>

      {message && (
        <div className="mt-5 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
          {message}
        </div>
      )}

      <div className="mt-6 overflow-x-auto rounded-md border border-border">
        {rows.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">No testimonials yet.</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Testimonial</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0 align-top">
                  <td className="px-4 py-4">
                    <span className="font-medium">{row.customer_name}</span>
                    {row.business_name ? (
                      <span className="block text-muted-foreground">{row.business_name}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">
                    <span className="line-clamp-3 max-w-md">{row.testimonial}</span>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">{row.rating ?? "—"}</td>
                  <td className="px-4 py-4 text-muted-foreground">
                    {row.active ? "Active" : "Inactive"}
                    {row.featured ? " · Featured" : ""}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => startEdit(row)}>
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => toggleFlag(row, "active")}
                      >
                        {row.active ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => toggleFlag(row, "featured")}
                      >
                        {row.featured ? "Unfeature" : "Feature"}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => remove(row)}>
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

      <form onSubmit={save} className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Customer name *
          <input
            className={inputClass}
            value={form.customer_name}
            onChange={(event) => setForm({ ...form, customer_name: event.target.value })}
            required
          />
        </label>

        <label className="text-sm font-medium">
          Business name
          <input
            className={inputClass}
            value={form.business_name}
            onChange={(event) => setForm({ ...form, business_name: event.target.value })}
            placeholder="Optional"
          />
        </label>

        <label className="text-sm font-medium sm:col-span-2">
          Testimonial *
          <textarea
            className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
            value={form.testimonial}
            onChange={(event) => setForm({ ...form, testimonial: event.target.value })}
            required
          />
        </label>

        <label className="text-sm font-medium">
          Rating (1–5)
          <input
            className={inputClass}
            type="number"
            min={1}
            max={5}
            step={1}
            value={form.rating}
            onChange={(event) => setForm({ ...form, rating: event.target.value })}
            placeholder="Optional"
          />
        </label>

        <div className="flex flex-wrap items-center gap-6 text-sm sm:pt-8">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm({ ...form, active: event.target.checked })}
            />
            Active
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => setForm({ ...form, featured: event.target.checked })}
            />
            Featured
          </label>
        </div>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
          <Button type="submit" disabled={saving} className="w-full sm:w-auto">
            {saving ? "Saving…" : editingId ? "Save changes" : "Add testimonial"}
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm} className="w-full sm:w-auto">
              Cancel edit
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
