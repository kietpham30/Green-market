"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { companySchema, fieldErrors, type FormState } from "@/lib/validation";

const VALUE_KEYS = ["name", "description", "taxCode", "businessLicenseRef", "province", "district", "address", "website", "phone"];

function values(formData: FormData): Record<string, string> {
  return Object.fromEntries(VALUE_KEYS.map((key) => [key, String(formData.get(key) ?? "")]));
}

export async function updateCompanyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/profile");
  const parsed = companySchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: values(formData) };
  }

  const data = parsed.data;
  const existing = await db.company.findUnique({ where: { userId: user.id } });

  if (!existing) {
    await db.company.create({
      data: {
        userId: user.id,
        name: data.name,
        description: data.description ?? null,
        taxCode: data.taxCode ?? null,
        businessLicenseRef: data.businessLicenseRef ?? null,
        province: data.province,
        district: data.district ?? null,
        address: data.address ?? null,
        website: data.website ?? null,
        phone: data.phone ?? null,
      },
    });
    redirect("/dashboard/profile?ok=companySaved");
  }

  const coreChanged =
    existing.name !== data.name ||
    (existing.taxCode ?? "") !== (data.taxCode ?? "") ||
    (existing.businessLicenseRef ?? "") !== (data.businessLicenseRef ?? "");

  const mustReverify = existing.verificationStatus === "VERIFIED" && coreChanged;

  await db.company.update({
    where: { userId: user.id },
    data: {
      name: data.name,
      description: data.description ?? null,
      taxCode: data.taxCode ?? null,
      businessLicenseRef: data.businessLicenseRef ?? null,
      province: data.province,
      district: data.district ?? null,
      address: data.address ?? null,
      website: data.website ?? null,
      phone: data.phone ?? null,
      ...(mustReverify
        ? {
            verificationStatus: "UNVERIFIED",
            verifiedAt: null,
            verificationNote: "Thông tin pháp lý đã thay đổi — vui lòng gửi xác minh lại.",
          }
        : {}),
    },
  });

  if (mustReverify) {
    await db.verificationEvent.create({
      data: {
        companyId: existing.id,
        actorId: user.id,
        action: "RESET",
        note: "Doanh nghiệp thay đổi tên hoặc thông tin pháp lý sau khi đã xác minh.",
      },
    });
  }

  redirect("/dashboard/profile?ok=companySaved");
}

export async function submitVerificationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/profile");
  const company = await db.company.findUnique({ where: { userId: user.id } });

  if (!company) {
    return {
      errors: { form: "Vui lòng lưu hồ sơ doanh nghiệp trước khi gửi xác minh." },
    };
  }
  if (company.verificationStatus === "PENDING") {
    return { errors: { form: "Hồ sơ của bạn đang chờ quản trị viên xem xét." } };
  }
  if (company.verificationStatus === "VERIFIED") {
    return { errors: { form: "Doanh nghiệp của bạn đã được xác minh." } };
  }

  const missing: string[] = [];
  if (!company.taxCode) missing.push("mã số thuế");
  if (!company.businessLicenseRef) missing.push("số giấy phép đăng ký kinh doanh");
  if (!company.address) missing.push("địa chỉ");
  if (missing.length) {
    return {
      errors: {
        form: `Vui lòng bổ sung ${missing.join(", ")} trong hồ sơ doanh nghiệp trước khi gửi xác minh.`,
      },
    };
  }

  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

  await db.company.update({
    where: { userId: user.id },
    data: {
      verificationStatus: "PENDING",
      submittedAt: new Date(),
      verificationNote: note || null,
    },
  });

  await db.verificationEvent.create({
    data: {
      companyId: company.id,
      actorId: user.id,
      action: "SUBMITTED",
      note: note || null,
    },
  });

  redirect("/dashboard/profile?ok=verificationSubmitted");
}
