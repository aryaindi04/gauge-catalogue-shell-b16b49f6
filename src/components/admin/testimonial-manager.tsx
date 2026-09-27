import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useDemoMode } from "@/lib/demo-mode-context";

type Testimonial = Tables<"testimonials">;

type TestimonialForm = {
  customer_name: string;
  business_name: string;
  testimonial: string;
  rating: number | null;
};

const emptyForm: TestimonialForm = {
  customer_name: "",
  business_name: "",
  testimonial: "",
  rating: 5,
};

export function TestimonialManager() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  const [form, setForm] = useState<TestimonialForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { isDemoMode, demoState, setDemoTestimonials } = useDemoMode();

  async function loadData() {
    if (isDemoMode && demoState) {
      setTestimonials(demoState.testimonials as Testimonial[]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load testimonials. Please try again.");
    } else {
      setTestimonials(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  // Keep local state in sync with the demo sandbox.
  useEffect(() => {
    if (isDemoMode && demoState) {
      setTestimonials(demoState.testimonials as Testimonial[]);
      setLoading(false);
    }
  }, [isDemoMode, demoState]);

  function openNewForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage(null);
    setFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("testimonial-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  function closeForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(false);
    setMessage(null);
  }

  function startEdit(testimonial: Testimonial) {
    setEditingId(testimonial.id);
    setForm({
      customer_name: testimonial.customer_name,
      business_name: testimonial.business_name ?? "",
      testimonial: testimonial.testimonial,
      rating: testimonial.rating,
    });
    setMessage(null);
    setFormOpen(true);
    window.setTimeout(() => {
      document
        .getElementById("testimonial-form")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function saveTestimonial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.customer_name.trim() || !form.testimonial.trim()) {
      setMessage("Customer name and testimonial text are required.");
      return;
    }

    setSaving(true);
    setMessage(null);

    const payload = {
      customer_name: form.customer_name.trim(),
      business_name: form.business_name.trim() || null,
      testimonial: form.testimonial.trim(),
      rating: form.rating,
      featured: true,
      updated_at: new Date().toISOString(),
    };

    if (isDemoMode) {
      if (editingId) {
        setDemoTestimonials((prev) =>
          prev.map((t) => (t.id === editingId ? { ...t, ...payload } : t))
        );
      } else {
        const newTestimonial = {
          ...payload,
          id: `demo-testimonial-${Date.now()}`,
          created_at: new Date().toISOString(),
        } as Testimonial;
        setDemoTestimonials((prev) => [newTestimonial, ...prev]);
      }
      setSaving(false);
    } else {
      const result = editingId
        ? await supabase.from("testimonials").update(payload).eq("id", editingId)
        : await supabase.from("testimonials").insert(payload);

      setSaving(false);

      if (result.error) {
        setMessage(result.error.message);
        return;
      }

      await loadData();
    }

    setMessage(editingId ? "Testimonial updated." : "Testimonial added.");
    closeForm();
  }

  async function deleteTestimonial(testimonial: Testimonial) {
    if (
      !window.confirm(
        `Delete testimonial from "${testimonial.customer_name}"? This cannot be undone.`,
      )
    )
      return;

    if (isDemoMode) {
      setDemoTestimonials((prev) => prev.filter((t) => t.id !== testimonial.id));
    } else {
      const { error } = await supabase.from("testimonials").delete().eq("id", testimonial.id);
      if (error) {
        setMessage(error.message);
        return;
      }
      await loadData();
    }

    if (editingId === testimonial.id) closeForm();
    setMessage("Testimonial deleted.");
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Testimonials</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage customer testimonials shown on the public website.
          </p>
        </div>
        {!formOpen && (
          <Button type="button" onClick={openNewForm} className="w-full sm:w-auto">
            Add testimonial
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
          <p className="p-5 text-sm text-muted-foreground">Loading testimonials…</p>
        ) : testimonials.length === 0 ? (
          <div className="p-5 text-sm text-muted-foreground">
            No testimonials yet. Click Add testimonial to create one.
          </div>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Feedback</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-4 font-medium">
                    {t.customer_name}
                    {t.business_name && (
                      <span className="block text-xs font-normal text-muted-foreground">
                        {t.business_name}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground max-w-xs truncate">
                    {t.testimonial}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(t)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => deleteTestimonial(t)}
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

      {formOpen && (
        <form
          id="testimonial-form"
          onSubmit={saveTestimonial}
          className="mt-8 border-t border-border pt-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                {editingId ? "Edit testimonial" : "New testimonial"}
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                {editingId ? "Update testimonial" : "Add a testimonial"}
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
              Customer name *
              <input
                className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="e.g. John Doe"
                required
              />
            </label>

            <label className="text-sm font-medium">
              Business name (optional)
              <input
                className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                placeholder="e.g. Acme Corp"
              />
            </label>

            <label className="text-sm font-medium sm:col-span-2">
              Testimonial text *
              <textarea
                className="mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={form.testimonial}
                onChange={(e) => setForm({ ...form, testimonial: e.target.value })}
                placeholder="The customer's feedback"
                required
              />
            </label>

            <label className="text-sm font-medium">
              Rating (1-5)
              <input
                type="number"
                min="1"
                max="5"
                className="mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring"
                value={form.rating ?? ""}
                onChange={(e) =>
                  setForm({ ...form, rating: e.target.value ? parseInt(e.target.value) : null })
                }
              />
            </label>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? "Saving…" : editingId ? "Save changes" : "Add testimonial"}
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
    </div>
  );
}
