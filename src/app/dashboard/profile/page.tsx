import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Clock, XCircle } from "@/components/icons";
import { FlashBanner } from "@/components/flash-banner";
import { CompanyForm } from "@/components/forms/company-form";
import { VerificationForm } from "@/components/forms/verification-form";
import { VerificationBadge } from "@/components/verification-badge";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Hồ sơ doanh nghiệp" };

const EVENT_LABELS: Record<string, string> = {
  SUBMITTED: "Gửi hồ sơ xác minh",
  APPROVED: "Được phê duyệt xác minh",
  REJECTED: "Hồ sơ bị từ chối",
  RESET: "Cần xác minh lại do thay đổi thông tin",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; onboarding?: string }>;
}) {
  const user = await requireUser("/dashboard/profile");
  const query = await searchParams;

  const company = await db.company.findUnique({
    where: { userId: user.id },
    include: {
      events: {
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { actor: { select: { fullName: true } } },
      },
    },
  });

  const defaults = {
    name: company?.name ?? "",
    description: company?.description ?? "",
    taxCode: company?.taxCode ?? "",
    businessLicenseRef: company?.businessLicenseRef ?? "",
    province: company?.province ?? "",
    district: company?.district ?? "",
    address: company?.address ?? "",
    website: company?.website ?? "",
    phone: company?.phone ?? user.phone ?? "",
  };

  const requirements = [
    { label: "Tên doanh nghiệp", done: Boolean(company?.name) },
    { label: "Mã số thuế", done: Boolean(company?.taxCode) },
    { label: "Số giấy phép đăng ký kinh doanh", done: Boolean(company?.businessLicenseRef) },
    { label: "Địa chỉ", done: Boolean(company?.address) },
    { label: "Tỉnh / thành phố", done: Boolean(company?.province) },
  ];

  const canSubmitVerification =
    company && company.verificationStatus !== "PENDING" && company.verificationStatus !== "VERIFIED";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Hồ sơ doanh nghiệp</h1>
          <p className="mt-1 text-sm text-charcoal/60">
            Thông tin này hiển thị công khai trên tin đăng và hồ sơ nhà cung cấp. Hãy giữ chính xác.
          </p>
        </div>
        <p className="text-sm text-charcoal/55">
          Tài khoản: <span className="font-medium text-charcoal/80">{user.email}</span>
        </p>
      </div>

      {query.onboarding ? (
        <div className="mt-4 rounded-lg border border-leaf-500/30 bg-leaf-100 px-4 py-3 text-sm text-forest-800">
          Chào mừng bạn đến RE:SOURCE. Hoàn thiện hồ sơ doanh nghiệp để bắt đầu đăng tin hoặc gửi yêu cầu báo
          giá.
        </div>
      ) : null}
      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="text-lg font-semibold text-forest-950">Thông tin doanh nghiệp</h2>
          <p className="mt-1 text-sm text-charcoal/55">
            {company ? "Cập nhật thông tin mới nhất bên dưới." : "Tạo hồ sơ doanh nghiệp để tiếp tục."}
          </p>
          <div className="mt-5">
            <CompanyForm defaults={defaults} />
          </div>
        </section>

        <div className="space-y-6">
          <section className={`${cardClass} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold text-forest-950">Xác minh doanh nghiệp</h2>
              <VerificationBadge status={company?.verificationStatus ?? "UNVERIFIED"} />
            </div>

            {company?.verificationStatus === "VERIFIED" ? (
              <div className="mt-4 flex gap-2 rounded-lg border border-leaf-500/30 bg-leaf-100/60 p-3.5 text-sm text-forest-800">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Doanh nghiệp đã được xác minh
                  {company.verifiedAt ? ` vào ${formatDate(company.verifiedAt)}` : ""}. Nhãn xác minh hiển thị trên
                  tin đăng và hồ sơ công khai.
                </p>
              </div>
            ) : null}

            {company?.verificationStatus === "PENDING" ? (
              <div className="mt-4 flex gap-2 rounded-lg border border-amber-300/60 bg-amber-50 p-3.5 text-sm text-amber-900">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Hồ sơ đã được gửi{company.submittedAt ? ` ngày ${formatDate(company.submittedAt)}` : ""} và đang
                  chờ quản trị viên xem xét. Bạn sẽ thấy cập nhật trạng thái tại đây.
                </p>
              </div>
            ) : null}

            {company?.verificationStatus === "REJECTED" ? (
              <div className="mt-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Hồ sơ xác minh bị từ chối.</p>
                  {company.verificationNote ? <p className="mt-1">Lý do: {company.verificationNote}</p> : null}
                  <p className="mt-1">Bổ sung thông tin và gửi lại hồ sơ bên dưới.</p>
                </div>
              </div>
            ) : null}

            <div className="mt-4 rounded-lg bg-sand-50 p-4">
              <p className="text-sm font-semibold text-forest-900">Điều kiện gửi xác minh</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {requirements.map((requirement) => (
                  <li key={requirement.label} className="flex items-center gap-2">
                    {requirement.done ? (
                      <CheckCircle className="h-4 w-4 text-leaf-600" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-sand-200" />
                    )}
                    <span className={requirement.done ? "text-charcoal/75" : "text-charcoal/45"}>
                      {requirement.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {!company ? (
              <p className="mt-4 text-sm leading-relaxed text-charcoal/60">
                Lưu hồ sơ doanh nghiệp trước, sau đó gửi xác minh.
              </p>
            ) : canSubmitVerification ? (
              <div className="mt-5">
                <VerificationForm />
              </div>
            ) : null}

            {company?.verificationNote && company.verificationStatus !== "REJECTED" ? (
              <p className="mt-3 text-xs leading-relaxed text-charcoal/50">
                Ghi chú xác minh: {company.verificationNote}
              </p>
            ) : null}
          </section>

          {company && company.events.length ? (
            <section className={`${cardClass} p-5 sm:p-6`}>
              <h2 className="text-base font-semibold text-forest-950">Lịch sử xác minh</h2>
              <ul className="mt-3 space-y-3">
                {company.events.map((event) => (
                  <li key={event.id} className="border-b border-sand-100 pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium text-charcoal/85">
                      {EVENT_LABELS[event.action] ?? event.action}
                    </p>
                    <p className="mt-0.5 text-xs text-charcoal/50">
                      {formatDate(event.createdAt)} · {event.actor.fullName}
                    </p>
                    {event.note ? <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{event.note}</p> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className={`${cardClass} p-5 text-sm leading-relaxed text-charcoal/60`}>
            <p className="font-semibold text-forest-950">Trách nhiệm thông tin</p>
            <p className="mt-2">
              Bạn chịu trách nhiệm về tính chính xác của thông tin doanh nghiệp và thông số vật liệu đăng tải.
              RE:SOURCE có thể ẩn tin đăng hoặc yêu cầu xác minh lại khi phát hiện sai lệch.
            </p>
            <Link href="/marketplace" className="mt-3 inline-block text-sm font-semibold text-forest-800 hover:underline">
              Đi tới thị trường →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
