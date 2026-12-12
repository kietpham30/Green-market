"use server";

import { redirect } from "next/navigation";
import { canSell } from "@/lib/constants";
import { requireUser, type SessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteUploadedFile, pickImageFiles, saveListingImages, validateImageSelection } from "@/lib/uploads";
import { draftListingSchema, fieldErrors, listingSchema, type FormState } from "@/lib/validation";

const VALUE_KEYS = [
  "title",
  "categoryId",
  "typeId",
  "description",
  "quantity",
  "unit",
  "price",
  "minOrderQuantity",
  "moisture",
  "packaging",
  "supplyFrequency",
  "applications",
  "availability",
  "province",
  "district",
  "deliveryNote",
];

function listingValues(formData: FormData): Record<string, string> {
  return Object.fromEntries(VALUE_KEYS.map((key) => [key, String(formData.get(key) ?? "")]));
}

async function requireSupplier(): Promise<SessionUser> {
  const user = await requireUser();
  if (!canSell(user.role)) redirect("/dashboard");
  if (!user.company) redirect("/dashboard/profile?error=profileRequired");
  return user;
}

type ParsedAttributes = { label: string; value: string; sortOrder: number }[];

function parseAttributes(formData: FormData): ParsedAttributes {
  const labels = formData.getAll("attributeLabel").map((value) => String(value));
  const values = formData.getAll("attributeValue").map((value) => String(value));
  return labels
    .map((label, index) => ({
      label: label.trim().slice(0, 80),
      value: (values[index] ?? "").trim().slice(0, 200),
    }))
    .filter((item) => item.label && item.value)
    .slice(0, 10)
    .map((item, index) => ({ ...item, sortOrder: index }));
}

async function validateTaxonomy(
  categoryId: string,
  typeId?: string,
): Promise<{ error: Record<string, string> | null }> {
  const category = await db.materialCategory.findFirst({ where: { id: categoryId, isActive: true } });
  if (!category) return { error: { categoryId: "Danh mục không hợp lệ hoặc đã ngừng hoạt động." } };
  if (typeId) {
    const type = await db.materialType.findFirst({
      where: { id: typeId, categoryId: category.id, isActive: true },
    });
    if (!type) return { error: { typeId: "Loại vật liệu không thuộc danh mục đã chọn." } };
  }
  return { error: null };
}

export async function createListingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const status = formData.get("intent") === "draft" ? "DRAFT" : "ACTIVE";
  const schema = status === "DRAFT" ? draftListingSchema : listingSchema;
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: listingValues(formData) };
  }

  const data = parsed.data;
  const taxonomy = await validateTaxonomy(data.categoryId, data.typeId ?? undefined);
  if (taxonomy.error?.categoryId) {
    return { errors: taxonomy.error, values: listingValues(formData) };
  }
  if (taxonomy.error?.typeId && status !== "DRAFT") {
    return { errors: taxonomy.error, values: listingValues(formData) };
  }
  const typeId = taxonomy.error?.typeId ? null : data.typeId ?? null;

  const files = pickImageFiles(formData);
  const imageErrors = validateImageSelection(files, 0);
  if (imageErrors.length) {
    return { errors: { images: imageErrors.join(" ") }, values: listingValues(formData) };
  }

  const attributes = parseAttributes(formData);

  const listing = await db.listing.create({
    data: {
      supplierId: user.id,
      categoryId: data.categoryId,
      typeId,
      title: data.title,
      description: data.description,
      quantity: data.quantity,
      unit: data.unit,
      price: data.price ?? null,
      priceNegotiable: data.priceNegotiable,
      minOrderQuantity: data.minOrderQuantity ?? null,
      moisture: data.moisture ?? null,
      packaging: data.packaging ?? null,
      supplyFrequency: data.supplyFrequency ?? null,
      applications: data.applications ?? null,
      availability: data.availability,
      province: data.province,
      district: data.district ?? null,
      deliveryNote: data.deliveryNote ?? null,
      status,
      publishedAt: status === "ACTIVE" ? new Date() : null,
      attributes: { create: attributes },
    },
  });

  if (files.length) {
    const upload = await saveListingImages(listing.id, files, 0);
    if (upload.saved.length) {
      await db.listingImage.createMany({
        data: upload.saved.map((url, index) => ({ listingId: listing.id, url, sortOrder: index })),
      });
    }
    if (upload.errors.length && upload.saved.length === 0) {
      await db.listing.delete({ where: { id: listing.id } });
      return { errors: { images: upload.errors.join(" ") }, values: listingValues(formData) };
    }
  }

  redirect(`/dashboard/supplier/listings?ok=${status === "ACTIVE" ? "listingPublished" : "draftSaved"}`);
}

async function getOwnedListing(userId: string, listingId: string) {
  const listing = await db.listing.findFirst({
    where: { id: listingId, supplierId: userId },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!listing) redirect("/dashboard/supplier/listings?error=invalidRequest");
  return listing;
}

export async function updateListingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireSupplier();
  const listingId = String(formData.get("listingId") ?? "");
  const listing = await getOwnedListing(user.id, listingId);

  const status = formData.get("intent") === "draft" ? "DRAFT" : "ACTIVE";
  const schema = status === "DRAFT" ? draftListingSchema : listingSchema;
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: listingValues(formData) };
  }

  const data = parsed.data;
  const taxonomy = await validateTaxonomy(data.categoryId, data.typeId ?? undefined);
  if (taxonomy.error?.categoryId) {
    return { errors: taxonomy.error, values: listingValues(formData) };
  }
  if (taxonomy.error?.typeId && status !== "DRAFT") {
    return { errors: taxonomy.error, values: listingValues(formData) };
  }
  const typeId = taxonomy.error?.typeId ? null : data.typeId ?? null;

  const files = pickImageFiles(formData);
  const imageErrors = validateImageSelection(files, listing.images.length);
  if (imageErrors.length) {
    return { errors: { images: imageErrors.join(" ") }, values: listingValues(formData) };
  }

  const attributes = parseAttributes(formData);

  await db.listing.update({
    where: { id: listing.id },
    data: {
      categoryId: data.categoryId,
      typeId,
      title: data.title,
      description: data.description,
      quantity: data.quantity,
      unit: data.unit,
      price: data.price ?? null,
      priceNegotiable: data.priceNegotiable,
      minOrderQuantity: data.minOrderQuantity ?? null,
      moisture: data.moisture ?? null,
      packaging: data.packaging ?? null,
      supplyFrequency: data.supplyFrequency ?? null,
      applications: data.applications ?? null,
      availability: data.availability,
      province: data.province,
      district: data.district ?? null,
      deliveryNote: data.deliveryNote ?? null,
      status,
      publishedAt: status === "ACTIVE" ? new Date() : listing.publishedAt,
      attributes: { deleteMany: {}, create: attributes },
    },
  });

  if (files.length) {
    const upload = await saveListingImages(listing.id, files, listing.images.length);
    if (upload.saved.length) {
      await db.listingImage.createMany({
        data: upload.saved.map((url, index) => ({
          listingId: listing.id,
          url,
          sortOrder: listing.images.length + index,
        })),
      });
    }
  }

  redirect(`/dashboard/supplier/listings?ok=${status === "ACTIVE" ? "listingUpdated" : "draftSaved"}`);
}

export async function setListingStatusAction(formData: FormData): Promise<void> {
  const user = await requireSupplier();
  const listingId = String(formData.get("listingId") ?? "");
  const action = String(formData.get("action") ?? "");
  const listing = await getOwnedListing(user.id, listingId);

  if (action === "archive") {
    await db.listing.update({ where: { id: listing.id }, data: { status: "ARCHIVED" } });
    redirect("/dashboard/supplier/listings?ok=listingArchived");
  }
  if (action === "restore") {
    await db.listing.update({
      where: { id: listing.id },
      data: { status: "ACTIVE", publishedAt: listing.publishedAt ?? new Date() },
    });
    redirect("/dashboard/supplier/listings?ok=listingRestored");
  }
  redirect("/dashboard/supplier/listings?error=invalidRequest");
}

export async function deleteDraftAction(formData: FormData): Promise<void> {
  const user = await requireSupplier();
  const listingId = String(formData.get("listingId") ?? "");
  const listing = await getOwnedListing(user.id, listingId);

  if (listing.status !== "DRAFT") {
    redirect("/dashboard/supplier/listings?error=invalidRequest");
  }

  for (const image of listing.images) {
    await deleteUploadedFile(image.url);
  }
  await db.listing.delete({ where: { id: listing.id } });
  redirect("/dashboard/supplier/listings?ok=listingDeleted");
}

export async function deleteListingImageAction(formData: FormData): Promise<void> {
  const user = await requireSupplier();
  const listingId = String(formData.get("listingId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");
  const listing = await getOwnedListing(user.id, listingId);

  const image = await db.listingImage.findFirst({
    where: { id: imageId, listingId: listing.id },
  });
  if (!image) redirect(`/dashboard/supplier/listings/${listing.id}/edit?error=invalidRequest`);

  await db.listingImage.delete({ where: { id: image.id } });
  await deleteUploadedFile(image.url);
  redirect(`/dashboard/supplier/listings/${listing.id}/edit?ok=imageRemoved`);
}
