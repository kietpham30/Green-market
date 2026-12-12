"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slug";
import {
  categorySchema,
  fieldErrors,
  materialTypeSchema,
  type FormState,
  verificationReviewSchema,
} from "@/lib/validation";

export async function reviewVerificationAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const companyId = String(formData.get("companyId") ?? "");
  const parsed = verificationReviewSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    redirect("/dashboard/admin/verifications?error=invalidRequest");
  }

  const company = await db.company.findUnique({ where: { id: companyId } });
  if (!company || company.verificationStatus !== "PENDING") {
    redirect("/dashboard/admin/verifications?error=invalidRequest");
  }

  const { decision, note } = parsed.data;
  if (decision === "REJECT" && (!note || note.length < 3)) {
    redirect("/dashboard/admin/verifications?error=rejectionNoteRequired");
  }

  const approved = decision === "APPROVE";

  await db.company.update({
    where: { id: company.id },
    data: {
      verificationStatus: approved ? "VERIFIED" : "REJECTED",
      verifiedAt: approved ? new Date() : null,
      verificationNote: note || null,
    },
  });

  await db.verificationEvent.create({
    data: {
      companyId: company.id,
      actorId: admin.id,
      action: approved ? "APPROVED" : "REJECTED",
      note: note || null,
    },
  });

  redirect(
    `/dashboard/admin/verifications?ok=${approved ? "verificationApproved" : "verificationRejected"}`,
  );
}

function adminReturnTo(formData: FormData): string {
  const raw = String(formData.get("returnTo") ?? "");
  if (raw.startsWith("/dashboard/admin/") && !raw.includes("//")) {
    return raw.split("?")[0];
  }
  return "/dashboard/admin/listings";
}

export async function moderateListingAction(formData: FormData): Promise<void> {
  await requireRole("ADMIN");
  const listingId = String(formData.get("listingId") ?? "");
  const action = String(formData.get("action") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 500);
  const returnTo = adminReturnTo(formData);

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    redirect(`${returnTo}?error=invalidRequest`);
  }

  if (action === "hide") {
    await db.listing.update({
      where: { id: listing.id },
      data: { moderationStatus: "HIDDEN", moderationNote: note || "Ẩn bởi quản trị viên." },
    });
    redirect(`${returnTo}?ok=listingHidden`);
  }
  if (action === "unhide") {
    await db.listing.update({
      where: { id: listing.id },
      data: { moderationStatus: "VISIBLE", moderationNote: null },
    });
    redirect(`${returnTo}?ok=listingUnhidden`);
  }
  redirect(`${returnTo}?error=invalidRequest`);
}

export async function resolveReportAction(formData: FormData): Promise<void> {
  await requireRole("ADMIN");
  const reportId = String(formData.get("reportId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim().slice(0, 500);

  if (decision !== "RESOLVED" && decision !== "DISMISSED") {
    redirect("/dashboard/admin/reports?error=invalidRequest");
  }

  const report = await db.report.findUnique({ where: { id: reportId } });
  if (!report || report.status !== "OPEN") {
    redirect("/dashboard/admin/reports?error=invalidRequest");
  }

  await db.report.update({
    where: { id: report.id },
    data: {
      status: decision,
      resolutionNote: note || null,
      resolvedAt: new Date(),
    },
  });

  redirect(`/dashboard/admin/reports?ok=${decision === "RESOLVED" ? "reportResolved" : "reportDismissed"}`);
}

export async function createCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("ADMIN");
  const parsed = categorySchema.safeParse(Object.fromEntries(formData.entries()));
  const values = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    types: String(formData.get("types") ?? ""),
  };

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values };
  }

  const name = parsed.data.name;
  const slug = slugify(name) || `danh-muc-${Date.now()}`;
  const duplicate = await db.materialCategory.findFirst({
    where: { OR: [{ name }, { slug }] },
    select: { id: true },
  });
  if (duplicate) {
    return { errors: { name: "Danh mục này đã tồn tại." }, values };
  }

  const typeNames = (parsed.data.types ?? "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);

  const maxSort = await db.materialCategory.aggregate({ _max: { sortOrder: true } });

  try {
    await db.materialCategory.create({
      data: {
        name,
        slug,
        description: parsed.data.description ?? null,
        sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
        types: {
          create: [...new Set(typeNames)].map((typeName, index) => ({
            name: typeName,
            sortOrder: index,
          })),
        },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { errors: { name: "Danh mục hoặc đường dẫn đã tồn tại." }, values };
    }
    throw error;
  }

  redirect("/dashboard/admin/categories?ok=categoryCreated");
}

export async function renameCategoryAction(formData: FormData): Promise<void> {
  await requireRole("ADMIN");
  const categoryId = String(formData.get("categoryId") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (name.length < 2 || name.length > 80) {
    redirect("/dashboard/admin/categories?error=invalidRequest");
  }

  const category = await db.materialCategory.findUnique({ where: { id: categoryId } });
  if (!category) {
    redirect("/dashboard/admin/categories?error=invalidRequest");
  }

  const slug = slugify(name) || category.slug;

  try {
    await db.materialCategory.update({
      where: { id: category.id },
      data: { name, slug },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect("/dashboard/admin/categories?error=invalidRequest");
    }
    throw error;
  }

  redirect("/dashboard/admin/categories?ok=categoryRenamed");
}

export async function addTypeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireRole("ADMIN");
  const parsed = materialTypeSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  const category = await db.materialCategory.findUnique({ where: { id: parsed.data.categoryId } });
  if (!category) {
    return { errors: { form: "Danh mục không tồn tại." } };
  }

  const duplicate = await db.materialType.findFirst({
    where: { categoryId: category.id, name: parsed.data.name },
    select: { id: true },
  });
  if (duplicate) {
    return { errors: { name: "Loại vật liệu này đã có trong danh mục." } };
  }

  const maxSort = await db.materialType.aggregate({
    where: { categoryId: category.id },
    _max: { sortOrder: true },
  });

  await db.materialType.create({
    data: {
      categoryId: category.id,
      name: parsed.data.name,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  redirect("/dashboard/admin/categories?ok=typeAdded");
}
