"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrors, reportSchema, type FormState } from "@/lib/validation";

export async function createReportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const listingId = String(formData.get("listingId") ?? "");

  const listing = await db.listing.findUnique({
    where: { id: listingId },
    select: { id: true, supplierId: true },
  });
  if (!listing) {
    return { errors: { form: "Không tìm thấy tin đăng." } };
  }
  if (listing.supplierId === user.id) {
    return { errors: { form: "Bạn không thể báo cáo tin đăng của chính mình." } };
  }

  const parsed = reportSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      values: {
        reason: String(formData.get("reason") ?? ""),
        details: String(formData.get("details") ?? ""),
      },
    };
  }

  const duplicate = await db.report.findFirst({
    where: { listingId: listing.id, reporterId: user.id, status: "OPEN" },
    select: { id: true },
  });
  if (duplicate) {
    return { errors: { form: "Bạn đã báo cáo tin đăng này và đang chờ xử lý." } };
  }

  await db.report.create({
    data: {
      listingId: listing.id,
      reporterId: user.id,
      reason: parsed.data.reason,
      details: parsed.data.details ?? null,
    },
  });

  redirect(`/listings/${listing.id}?ok=reportSent`);
}
