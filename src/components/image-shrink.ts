/**
 * Shrinks a large picture in the browser before upload.
 * Keeps the original when it is already small enough.
 * GIF files are returned as-is to keep their animation.
 */
export async function shrinkImage(
  file: File,
  maxSide: number,
  maxBytes: number,
): Promise<File> {
  if (typeof document === "undefined") return file;
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  // Small file and small dimensions: no change needed.
  if (longest <= maxSide && file.size <= 600 * 1024) {
    bitmap.close?.();
    return file;
  }

  const scale = Math.min(1, maxSide / longest);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close?.();
    return file;
  }
  // White background keeps transparent areas clean after JPEG conversion.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let best: Blob | null = null;
  for (const quality of [0.86, 0.74, 0.62]) {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", quality);
    });
    if (!blob) break;
    best = blob;
    if (blob.size <= maxBytes) break;
  }
  if (!best) return file;
  // The original is already smaller and within size limits: keep it.
  if (longest <= maxSide && file.size <= best.size) return file;

  const base = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([best], `${base}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
