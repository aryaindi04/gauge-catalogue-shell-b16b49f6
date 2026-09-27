import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { siteSettings as hardcodedSettings } from "@/data/catalogue";
import { useDemoMode } from "@/lib/demo-mode-context";

interface SiteSettingsForm {
  company_name: string;
  legal_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  business_hours: string;
  instagram: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  about_summary: string;
}

const emptyForm: SiteSettingsForm = {
  company_name: "",
  legal_name: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  business_hours: "",
  instagram: "",
  hero_eyebrow: "",
  hero_title: "",
  hero_subtitle: "",
  about_summary: "",
};

export function SiteSettingsManager() {
  const [form, setForm] = useState<SiteSettingsForm>(emptyForm);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { isDemoMode, demoState, setDemoSiteSettings } = useDemoMode();

  async function loadSettings() {
    setLoading(true);
    try {
      let data = null;
      let error = null;

      if (isDemoMode && demoState?.siteSettings) {
        data = demoState.siteSettings;
      } else {
        const result = await supabase
          .from("site_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        data = result.data;
        error = result.error;
      }

      if (error) {
        toast.error("Could not load site settings: " + error.message);
        setLoading(false);
        return;
      }

      if (data) {
        setExistingId(data.id);

        const homepage = (data.homepage_copy ?? {}) as Record<string, unknown>;
        const str = (v: unknown) => (typeof v === "string" ? v : "");

        setForm({
          company_name: hardcodedSettings.companyName,
          legal_name: hardcodedSettings.legalName,
          phone: hardcodedSettings.phone,
          whatsapp: hardcodedSettings.whatsapp,
          email: hardcodedSettings.email,
          address: hardcodedSettings.address,
          business_hours: hardcodedSettings.businessHours,
          instagram: hardcodedSettings.instagram ?? "",
          hero_eyebrow: str(homepage["heroEyebrow"]),
          hero_title: str(homepage["heroTitle"]),
          hero_subtitle: str(homepage["heroSubtitle"]),
          about_summary: hardcodedSettings.homepage.aboutSummary,
        });
      } else {
        // No existing row — keep defaults
        setExistingId(null);
        setForm(emptyForm);
      }
    } catch (err) {
      toast.error("Unexpected error loading settings.");
      console.error(err);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function updateField<K extends keyof SiteSettingsForm>(key: K, value: SiteSettingsForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function isValidEmail(value: string): boolean {
    if (!value) return true; // empty is fine
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Basic email validation
    if (form.email && !isValidEmail(form.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSaving(true);

    const payload = {
      company_name: form.company_name.trim() || null,
      legal_name: form.legal_name.trim() || null,
      phone: form.phone.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      business_hours: form.business_hours.trim() || null,
      instagram: form.instagram.trim() || null,
      homepage_copy: {
        heroEyebrow: form.hero_eyebrow.trim(),
        heroTitle: form.hero_title.trim(),
        heroSubtitle: form.hero_subtitle.trim(),
        aboutSummary: form.about_summary.trim(),
      },
      updated_at: new Date().toISOString(),
    };

    // Remove portfolio identity fields so they don't overwrite the real database
    const {
      company_name,
      legal_name,
      phone,
      whatsapp,
      email,
      address,
      business_hours,
      instagram,
      ...safePayload
    } = payload;

    try {
      if (isDemoMode) {
        // In demo mode we store the FULL payload (including identity fields)
        // since it's only in-memory and won't touch the real database.
        const newSettings = {
          ...payload,
          id: existingId || `demo-settings-${Date.now()}`,
        } as any;
        setDemoSiteSettings(newSettings);
        setExistingId(newSettings.id);
        toast.success("Site settings saved in Demo Mode.");
      } else {
        if (existingId) {
          // Update existing row (safely without identity fields)
          const { error } = await supabase
            .from("site_settings")
            .update(safePayload)
            .eq("id", existingId);

          if (error) {
            toast.error("Failed to save settings: " + error.message);
            setSaving(false);
            return;
          }
          toast.success("Site settings saved.");
        } else {
          // Insert new row
          const { data, error } = await supabase
            .from("site_settings")
            .insert(safePayload)
            .select("id")
            .single();

          if (error) {
            toast.error("Failed to save settings: " + error.message);
            setSaving(false);
            return;
          }
          setExistingId(data.id);
          toast.success("Site settings created.");
        }

        // Reload to confirm persistence (real mode only)
        await loadSettings();
      }
    } catch (err) {
      toast.error("Unexpected error saving settings.");
      console.error(err);
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
        <p className="text-sm text-muted-foreground">Loading site settings…</p>
      </div>
    );
  }

  const inputClass =
    "mt-2 flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-ring";
  const textareaClass =
    "mt-2 min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-ring";

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* ── General Information ── */}
      <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            General
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Company Information</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Contact details and business information used across the site.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Company name
            <input
              className={inputClass}
              value={form.company_name}
              onChange={(e) => updateField("company_name", e.target.value)}
              placeholder="e.g. Velora Hospitality"
            />
          </label>

          <label className="text-sm font-medium">
            Legal name
            <input
              className={inputClass}
              value={form.legal_name}
              onChange={(e) => updateField("legal_name", e.target.value)}
              placeholder="e.g. Velora Hospitality"
            />
          </label>

          <label className="text-sm font-medium">
            Phone
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="e.g. +91 90000 12345"
            />
          </label>

          <label className="text-sm font-medium">
            WhatsApp
            <input
              className={inputClass}
              value={form.whatsapp}
              onChange={(e) => updateField("whatsapp", e.target.value)}
              placeholder="e.g. 919000012346"
            />
          </label>

          <label className="text-sm font-medium">
            Email
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="e.g. contact@velorahospitality.com"
            />
          </label>

          <label className="text-sm font-medium">
            Instagram URL
            <input
              className={inputClass}
              value={form.instagram}
              onChange={(e) => updateField("instagram", e.target.value)}
              placeholder="e.g. https://instagram.com/velorahospitality"
            />
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Address
            <textarea
              className={textareaClass}
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Full business address"
              rows={2}
            />
          </label>

          <label className="text-sm font-medium sm:col-span-2">
            Business hours
            <input
              className={inputClass}
              value={form.business_hours}
              onChange={(e) => updateField("business_hours", e.target.value)}
              placeholder="e.g. Mon – Sat, 10:00 – 19:00 IST"
            />
          </label>
        </div>
      </div>

      {/* ── Homepage Copy ── */}
      <div className="rounded-lg border border-border bg-card p-5 shadow-card sm:p-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Homepage
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Homepage Copy</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Text content displayed in the hero section and about area of the homepage.
          </p>
        </div>

        <div className="mt-6 grid gap-5">
          <label className="text-sm font-medium">
            Hero eyebrow
            <input
              className={inputClass}
              value={form.hero_eyebrow}
              onChange={(e) => updateField("hero_eyebrow", e.target.value)}
              placeholder="e.g. B2B hospitality supplies"
            />
          </label>

          <label className="text-sm font-medium">
            Hero title
            <input
              className={inputClass}
              value={form.hero_title}
              onChange={(e) => updateField("hero_title", e.target.value)}
              placeholder="e.g. Hotelware supplied at hospitality scale"
            />
          </label>

          <label className="text-sm font-medium">
            Hero subtitle
            <textarea
              className={textareaClass}
              value={form.hero_subtitle}
              onChange={(e) => updateField("hero_subtitle", e.target.value)}
              placeholder="A longer description shown below the hero title"
              rows={3}
            />
          </label>

          <label className="text-sm font-medium">
            About summary
            <textarea
              className={textareaClass}
              value={form.about_summary}
              onChange={(e) => updateField("about_summary", e.target.value)}
              placeholder="A summary paragraph about the company"
              rows={3}
            />
          </label>
        </div>
      </div>



      {/* ── Save Button ── */}
      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="min-w-[140px]">
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
