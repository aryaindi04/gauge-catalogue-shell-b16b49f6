import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ALLOWED_IMAGE_TYPES,
  uploadProductImage,
  useResolvedImageUrls,
  validateImageFile,
} from "@/lib/product-images";

import { useDemoMode } from "@/lib/demo-mode-context";

export function ProductImageManager({
  values,
  folder,
  onChange,
  onUploaded,
  onUploadingChange,
}: {
  values: string[];
  folder: string;
  onChange: (next: string[]) => void;
  onUploaded?: (path: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isDemoMode } = useDemoMode();
  const urls = useResolvedImageUrls(values);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const rejected: string[] = [];
    const accepted: File[] = [];

    for (const file of files) {
      const problem = validateImageFile(file);
      if (problem) rejected.push(problem);
      else accepted.push(file);
    }

    setError(rejected.length > 0 ? rejected.join(" ") : null);
    if (inputRef.current) inputRef.current.value = "";
    if (accepted.length === 0) return;

    setUploading(true);
    onUploadingChange?.(true);

    const uploaded: string[] = [];
    const failures: string[] = [];

    for (const file of accepted) {
      try {
        let path: string;
        if (isDemoMode) {
          path = URL.createObjectURL(file);
        } else {
          path = await uploadProductImage(file, folder);
        }
        uploaded.push(path);
        onUploaded?.(path);
      } catch (uploadError) {
        failures.push(
          `${file.name}: ${uploadError instanceof Error ? uploadError.message : "upload failed"}.`,
        );
      }
    }

    setUploading(false);
    onUploadingChange?.(false);

    if (uploaded.length > 0) onChange([...values, ...uploaded]);
    if (failures.length > 0) {
      setError([...rejected, ...failures].join(" "));
    }
  }

  function makePrimary(index: number) {
    const next = [...values];
    const [picked] = next.splice(index, 1);
    if (picked) onChange([picked, ...next]);
  }

  function removeAt(index: number) {
    onChange(values.filter((_, i) => i !== index));
  }

  return (
    <div className="sm:col-span-2">
      <p className="text-sm font-medium">Product images</p>
      <p className="mt-1 text-xs text-muted-foreground">
        JPG, PNG, WebP or AVIF up to 5 MB each. The first image is the cover shown in the catalogue.
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          ref={inputRef}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          multiple
          onChange={(event) => handleFiles(event.target.files)}
          className="block w-full min-w-0 cursor-pointer rounded-md border border-input bg-background p-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
        {uploading && <span className="text-xs text-muted-foreground">Uploading…</span>}
      </div>

      {error && (
        <p className="mt-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {error}
        </p>
      )}

      {values.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
          No images yet. This product will show the catalogue placeholder.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {values.map((value, index) => (
            <li
              key={value}
              className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-background"
            >
              <div className="relative aspect-[4/3] bg-muted">
                {urls[index] ? (
                  <img
                    src={urls[index]}
                    alt={`Product image ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[11px] text-muted-foreground">
                    Loading…
                  </div>
                )}
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                    Primary
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 p-2">
                {index !== 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-xs"
                    onClick={() => makePrimary(index)}
                  >
                    Make cover
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => removeAt(index)}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
