import "server-only";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 6;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export type UploadResult = { saved: string[]; errors: string[] };

export function pickImageFiles(formData: FormData): File[] {
  return formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

export function validateImageSelection(files: File[], existingCount = 0): string[] {
  const errors: string[] = [];
  if (existingCount + files.length > MAX_IMAGES) {
    errors.push(`Mỗi tin đăng tối đa ${MAX_IMAGES} ảnh.`);
  }
  for (const file of files) {
    if (!ALLOWED_TYPES[file.type]) {
      errors.push(`Ảnh "${file.name}" không đúng định dạng (chỉ nhận JPG, PNG, WebP).`);
    } else if (file.size > MAX_FILE_SIZE) {
      errors.push(`Ảnh "${file.name}" vượt quá 5MB.`);
    }
  }
  return errors;
}

export async function saveListingImages(
  listingId: string,
  files: File[],
  existingCount: number,
): Promise<UploadResult> {
  const room = Math.max(0, MAX_IMAGES - existingCount);
  const accepted = files.slice(0, room);
  const result: UploadResult = { saved: [], errors: [] };

  if (files.length > room) {
    result.errors.push(`Mỗi tin đăng tối đa ${MAX_IMAGES} ảnh.`);
  }
  if (accepted.length === 0) return result;

  const dir = path.join(process.cwd(), "public", "uploads", "listings", listingId);
  await mkdir(dir, { recursive: true });

  for (const file of accepted) {
    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      result.errors.push(`Ảnh "${file.name}" không đúng định dạng (chỉ nhận JPG, PNG, WebP).`);
      continue;
    }
    if (file.size > MAX_FILE_SIZE) {
      result.errors.push(`Ảnh "${file.name}" vượt quá 5MB.`);
      continue;
    }
    const filename = `${randomUUID()}${extension}`;
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(dir, filename), buffer);
      result.saved.push(`/uploads/listings/${listingId}/${filename}`);
    } catch {
      result.errors.push(`Không thể lưu ảnh "${file.name}". Vui lòng thử lại.`);
    }
  }

  return result;
}

export async function deleteUploadedFile(url: string): Promise<void> {
  if (!url.startsWith("/uploads/listings/") || url.includes("..")) return;
  const absolute = path.join(process.cwd(), "public", url);
  try {
    await unlink(absolute);
  } catch {
    // Tệp có thể đã bị xóa trước đó; không chặn thao tác.
  }
}
