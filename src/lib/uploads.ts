import { supabase } from "@/integrations/supabase/client";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
export const ALLOWED_PDF_TYPES = ["application/pdf"];

export const validateImageFile = (file: File): string | null => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return "Formats acceptés : JPG, PNG, WEBP uniquement.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image trop lourde (max 5 Mo). Poids actuel : ${(file.size / 1024 / 1024).toFixed(1)} Mo.`;
  }
  return null;
};

export const validatePdfFile = (file: File): string | null => {
  if (!ALLOWED_PDF_TYPES.includes(file.type.toLowerCase())) {
    return "Format accepté : PDF uniquement.";
  }
  if (file.size > MAX_PDF_BYTES) {
    return `Fichier trop lourd (max 10 Mo). Poids actuel : ${(file.size / 1024 / 1024).toFixed(1)} Mo.`;
  }
  return null;
};

/**
 * Compress + resize image to JPEG via canvas. Returns a new File.
 * - Max edge 1600px
 * - Quality 0.85
 */
export const compressImage = async (file: File, maxEdge = 1600, quality = 0.85): Promise<File> => {
  if (file.type === "image/png" || file.type === "image/webp" || file.type === "image/jpeg") {
    try {
      const bitmap = await createImageBitmap(file);
      const ratio = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      const w = Math.round(bitmap.width * ratio);
      const h = Math.round(bitmap.height * ratio);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, w, h);
      const blob: Blob | null = await new Promise(res => canvas.toBlob(res, "image/jpeg", quality));
      if (!blob) return file;
      const name = file.name.replace(/\.(png|webp|jpe?g)$/i, "") + ".jpg";
      return new File([blob], name, { type: "image/jpeg" });
    } catch {
      return file;
    }
  }
  return file;
};

export interface UploadResult {
  path: string;
  publicUrl: string | null;
}

export const uploadFile = async (
  bucket: string,
  userId: string,
  file: File,
  prefix = "file"
): Promise<UploadResult> => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${userId}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { path, publicUrl: data?.publicUrl ?? null };
};

export const getSignedUrl = async (
  bucket: string,
  path: string,
  expiresIn = 3600
): Promise<string | null> => {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) return null;
  return data.signedUrl;
};

export const removeFile = async (bucket: string, path: string) => {
  if (!path) return;
  await supabase.storage.from(bucket).remove([path]);
};
