import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Product image storage helpers.
 *
 * `products.images` is an ordered text[]. Index 0 is always the primary/cover
 * image. Each entry is either:
 *  - a storage object path inside the private `product-images` bucket
 *    (e.g. `products/chafing-dish/1712-abc.jpg`), or
 *  - an absolute URL / bundled asset path kept for backwards compatibility.
 *
 * The bucket is private (public buckets are disabled for this workspace), so
 * storage paths are resolved to short-lived signed URLs for display.
 */

export const PRODUCT_IMAGE_BUCKET = "product-images";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const SIGNED_URL_TTL_SECONDS = 60 * 60;

/** True when the stored value is an object path in our storage bucket. */
export function isStoragePath(value: string): boolean {
  return !/^(https?:|data:|blob:|\/)/i.test(value);
}

export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `${file.name}: unsupported file type. Use JPG, PNG, WebP or AVIF.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `${file.name}: file is larger than 5 MB.`;
  }
  return null;
}

function extensionFor(file: File): string {
  const fromName = file.name.includes(".") ? file.name.split(".").pop() : null;
  if (fromName && /^[a-z0-9]{1,5}$/i.test(fromName)) return fromName.toLowerCase();
  return file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
}

/** Uploads one image and returns its storage object path. */
export async function uploadProductImage(file: File, folder: string): Promise<string> {
  const safeFolder = (folder || "misc").replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
  const path = `products/${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });

  if (error) throw error;
  return path;
}

/** Removes storage objects; external URLs are ignored. */
export async function deleteProductImages(values: string[]): Promise<void> {
  const paths = values.filter(isStoragePath);
  if (paths.length === 0) return;
  await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove(paths);
}

/** Uploads a single category image and returns its storage object path. */
export async function uploadCategoryImage(file: File, slug: string): Promise<string> {
  const safeSlug = (slug || "misc").replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
  const path = `categories/${safeSlug}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });

  if (error) throw error;
  return path;
}

/** Removes a single category image from storage; external URLs are ignored. */
export async function deleteCategoryImage(value: string): Promise<void> {
  if (!isStoragePath(value)) return;
  await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([value]);
}

/** Resolves stored values (paths or URLs) into displayable URLs, order preserved. */
export async function resolveImageUrls(values: string[]): Promise<string[]> {
  if (values.length === 0) return [];

  const paths = values.filter(isStoragePath);
  const signedByPath = new Map<string, string>();

  if (paths.length > 0) {
    const { data } = await supabase.storage
      .from(PRODUCT_IMAGE_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);

    for (const entry of data ?? []) {
      if (entry.signedUrl && entry.path) signedByPath.set(entry.path, entry.signedUrl);
    }
  }

  return values
    .map((value) => (isStoragePath(value) ? (signedByPath.get(value) ?? "") : value))
    .filter(Boolean);
}

/** Transforms a resolved Supabase image URL (public or signed) to use Image Transformations. */
export function getTransformedImageUrl(
  url: string | undefined,
  width: number = 400,
): string | undefined {
  if (!url) return url;

  // For signed URLs
  if (url.includes("/storage/v1/object/sign/")) {
    return (
      url.replace("/storage/v1/object/sign/", "/storage/v1/render/image/sign/") +
      `&width=${width}&format=webp`
    );
  }

  // For public URLs
  if (url.includes("/storage/v1/object/public/")) {
    const separator = url.includes("?") ? "&" : "?";
    return (
      url.replace("/storage/v1/object/public/", "/storage/v1/render/image/public/") +
      `${separator}width=${width}&format=webp`
    );
  }

  return url;
}

/** React hook wrapper around {@link resolveImageUrls}. */
export function useResolvedImageUrls(values: string[]): string[] {
  const key = values.join("|");
  const [urls, setUrls] = useState<string[]>(() => values.filter((v) => !isStoragePath(v)));

  useEffect(() => {
    let mounted = true;
    const list = key ? key.split("|") : [];

    if (list.length === 0) {
      setUrls([]);
      return;
    }

    resolveImageUrls(list)
      .then((resolved) => {
        if (mounted) setUrls(resolved);
      })
      .catch(() => {
        if (mounted) setUrls(list.filter((v) => !isStoragePath(v)));
      });

    return () => {
      mounted = false;
    };
  }, [key]);

  return urls;
}
