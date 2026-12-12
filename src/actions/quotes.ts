"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { canBuy } from "@/lib/constants";
import { db } from "@/lib/db";
import { fieldErrors, quoteResponseSchema, quoteSchema, type FormState } from "@/lib/validation";

function quoteValues(formData: FormData): Record<string, string> {
  return {
    quantity: String(formData.get("quantity") ?? ""),
    unit: String(formData.get("unit") ?? ""),
    targetPrice: String(formData.get("targetPrice") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
}

export async function createQuoteAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const listingId = String(formData.get("listingId") ?? "");

  if (!canBuy(user.role)) {
    return { errors: { form: "Chỉ tài khoản người mua mới có thể gửi yêu cầu báo giá." } };
  }
  if (!user.company) {
    return { errors: { form: "Vui lòng hoàn thiện hồ sơ doanh nghiệp trước khi gửi yêu cầu báo giá." } };
  }

  const parsed = quoteSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: quoteValues(formData) };
  }

  const listing = await db.listing.findFirst({
    where: { id: listingId, status: "ACTIVE", moderationStatus: "VISIBLE" },
    select: { id: true, supplierId: true, title: true },
  });
  if (!listing) {
    return { errors: { form: "Tin đăng không còn khả dụng." }, values: quoteValues(formData) };
  }
  if (listing.supplierId === user.id) {
    return { errors: { form: "Bạn không thể gửi yêu cầu báo giá cho tin đăng của chính mình." } };
  }

  const openQuote = await db.quoteRequest.findFirst({
    where: {
      listingId: listing.id,
      buyerId: user.id,
      status: { in: ["PENDING", "RESPONDED", "ACCEPTED"] },
    },
    select: { id: true },
  });
  if (openQuote) {
    return {
      errors: { form: "Bạn đã có một yêu cầu đang xử lý cho tin đăng này. Theo dõi trong bảng điều khiển." },
    };
  }

  await db.quoteRequest.create({
    data: {
      listingId: listing.id,
      buyerId: user.id,
      supplierId: listing.supplierId,
      quantity: parsed.data.quantity,
      unit: parsed.data.unit,
      targetPrice: parsed.data.targetPrice ?? null,
      message: parsed.data.message,
    },
  });

  redirect(`/listings/${listing.id}?ok=quoteSent`);
}

export async function respondQuoteAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const quoteId = String(formData.get("quoteId") ?? "");

  const quote = await db.quoteRequest.findUnique({ where: { id: quoteId } });
  if (!quote || quote.supplierId !== user.id) {
    return { errors: { form: "Không tìm thấy yêu cầu báo giá." } };
  }
  if (quote.status === "CLOSED" || quote.status === "DECLINED") {
    return { errors: { form: "Yêu cầu này đã đóng, không thể phản hồi." } };
  }

  const parsed = quoteResponseSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error) };
  }

  await db.quoteRequest.update({
    where: { id: quote.id },
    data: {
      response: parsed.data.response,
      status: parsed.data.decision,
      respondedAt: new Date(),
    },
  });

  redirect("/dashboard/supplier/quotes?ok=quoteResponded");
}

export async function closeQuoteAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const quoteId = String(formData.get("quoteId") ?? "");

  const quote = await db.quoteRequest.findUnique({ where: { id: quoteId } });
  if (!quote || quote.buyerId !== user.id) {
    redirect("/dashboard/buyer?error=invalidRequest");
  }
  if (quote.status === "CLOSED") {
    redirect("/dashboard/buyer?ok=quoteClosed");
  }

  await db.quoteRequest.update({ where: { id: quote.id }, data: { status: "CLOSED" } });
  redirect("/dashboard/buyer?ok=quoteClosed");
}
