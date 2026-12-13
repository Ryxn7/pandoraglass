// Helpers for images in the Supabase "media" bucket: shrink photos for the web before
// upload, give them unique names, and map public URLs back to storage paths.
import { supabase } from "@/integrations/supabase/client";

const BUCKET = "media";
const MAX_EDGE = 2000; // px on the longest side; plenty for a full-screen lightbox
const QUALITY = 0.82;
const PASSTHROUGH_TYPES = ["image/jpeg", "image/webp"];

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

/** Resize to at most MAX_EDGE px and re-encode as WebP (JPEG where WebP encoding isn't supported). */
export async function compressImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    // Browsers apply the photo's EXIF rotation here, so phone pictures come out upright.
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      /heic|heif/i.test(file.type + file.name)
        ? `${file.name}: iPhone HEIC photos can't be read by this browser. Export it as JPEG first.`
        : `${file.name}: not an image this browser can read.`,
    );
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error(`${file.name}: couldn't process the image.`);
  ctx.fillStyle = "#fff"; // flatten transparent PNGs onto white in case we fall back to JPEG
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob = await canvasToBlob(canvas, "image/webp");
  if (!blob || blob.type !== "image/webp") blob = await canvasToBlob(canvas, "image/jpeg");
  if (!blob) throw new Error(`${file.name}: couldn't compress the image.`);

  // Already small and web-ready: keep the original rather than re-encode it bigger.
  if (scale === 1 && PASSTHROUGH_TYPES.includes(file.type) && file.size <= blob.size) return file;
  return blob;
}

function extensionFor(type: string): string {
  return type === "image/webp" ? "webp" : type === "image/png" ? "png" : "jpg";
}

function slugify(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/** Compress `file` and upload it under `folder/` with a unique name. Returns its public URL. */
export async function uploadImage(file: File, folder: "gallery" | "collections"): Promise<string> {
  const blob = await compressImage(file);
  const path = `${folder}/${slugify(file.name) || "photo"}-${crypto.randomUUID()}.${extensionFor(blob.type)}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000", // names are unique, so files never change: cache for a year
  });
  if (error) throw new Error(`${file.name}: ${error.message}`);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Storage path for a public URL in our media bucket, or null if the URL points anywhere else. */
export function mediaPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const prefix = supabase.storage.from(BUCKET).getPublicUrl("x").data.publicUrl.slice(0, -1);
  if (!url.startsWith(prefix)) return null;
  const path = decodeURIComponent(url.slice(prefix.length).split(/[?#]/)[0]);
  return path || null;
}

/**
 * Delete the storage files behind these URLs, skipping any file that a gallery photo or
 * collection cover still uses. Call after the rows themselves are gone.
 * Returns how many files could not be removed.
 */
export async function removeUnusedImages(urls: string[]): Promise<number> {
  const candidates = [...new Set(urls)].filter((u) => mediaPathFromUrl(u));
  if (candidates.length === 0) return 0;
  const [items, covers] = await Promise.all([
    supabase.from("gallery_items").select("image_url").in("image_url", candidates),
    supabase
      .from("gallery_collections")
      .select("cover_image_url")
      .in("cover_image_url", candidates),
  ]);
  if (items.error || covers.error) return candidates.length;
  const stillUsed = new Set([
    ...(items.data ?? []).map((r) => r.image_url),
    ...(covers.data ?? []).map((r) => r.cover_image_url),
  ]);
  const paths = candidates.filter((u) => !stillUsed.has(u)).map((u) => mediaPathFromUrl(u)!);
  if (paths.length === 0) return 0;
  const { data, error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) return paths.length;
  return paths.length - (data?.length ?? 0);
}
