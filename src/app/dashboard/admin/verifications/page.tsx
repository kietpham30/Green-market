import type { Metadata } from "next";
import Link from "next/link";
import { reviewVerificationAction } from "@/actions/admin";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { VERIFICATION_LABELS, type VerificationStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { cardClass, dangerButton, inputClass, labelClass, primaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Xác minh doanh nghiệp" };

export default async function AdminVerificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole("ADMIN");
  const query = await searchParams;

  const [pending, recent] = await Promise.all([
    db.company.findMany({
      where: { verificationStatus: "PENDING" },
      include: { user: { select: { fullName: true, email: true, phone: true } } },
      orderBy: { submittedAt: "asc" },
    }),
    db.company.findMany({
      where: { verificationStatus: { in: ["VERIFIED", "REJECTED"] } },
      include: { user: { select: { fullName: true } } },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-forest-950">Xác minh doanh nghiệp</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Đối chiếu mã số thuế và giấy phép kinh doanh trước khi xác minh. Chỉ những hồ sơ đã kiểm tra mới được đánh dấu
        “Đã xác minh”.
      </p>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <h2 className="mt-6 text-base font-semibold text-forest-950">Hồ sơ chờ xác minh ({pending.length})</h2>

      {pending.length === 0 ? (
        <div className={`${cardClass} mt-3 p-8 text-sm text-charcoal/60`}>Không có hồ sơ nào đang chờ xử lý.</div>
      ) : (
        <div className="mt-3 space-y-4">
          {pending.map((company) => (
            <article key={company.id} className={`${cardClass} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-forest-950">{company.name}</p>
                  <p className="mt-0.5 text-xs text-charcoal/55">
                    {company.user.fullName} · {company.user.email}
                    {company.submittedAt ? ` · gửi ${formatDate(company.submittedAt)}` : ""}
                  </p>
                </div>
                <Link href={`/suppliers/${company.userId}`} className="text-sm font-semibold text-forest-800 hover:underline">
                  Xem hồ sơ công khai →
                </Link>
              </div>

              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-charcoal/45">Mã số thuế</dt>
                  <dd className="text-charcoal/85">{company.taxCode || "Chưa cung cấp"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-charcoal/45">Giấy phép kinh doanh</dt>
                  <dd className="text-charcoal/85">{company.businessLicenseRef || "Chưa cung cấp"}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-charcoal/45">Địa chỉ</dt>
                  <dd className="text-charcoal/85">
                    {company.address || "Chưa cung cấp"}
                    {company.district ? `, ${company.district}` : ""}, {company.province}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-charcoal/45">Liên hệ</dt>
                  <dd className="text-charcoal/85">
                    {company.phone || company.user.phone || "Chưa cung cấp"}
                    {company.website ? ` · ${company.website}` : ""}
                  </dd>
                </div>
              </dl>

              {company.description ? (
                <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-charcoal/70">
                  {company.description}
                </p>
              ) : null}

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <form action={reviewVerificationAction} className="rounded-lg border border-leaf-100 bg-leaf-100/30 p-4">
                  <input type="hidden" name="companyId" value={company.id} />
                  <input type="hidden" name="decision" value="APPROVE" />
                  <label htmlFor={`approve-note-${company.id}`} className={labelClass}>
                    Ghi chú duyệt (không bắt buộc)
                  </label>
                  <input
                    id={`approve-note-${company.id}`}
                    name="note"
                    maxLength={500}
                    className={`${inputClass} bg-white`}
                    placeholder="Ví dụ: Đã đối chiếu MST trên cổng thông tin thuế."
                  />
                  <SubmitButton className={`${primaryButton} mt-3`} pendingLabel="Đang duyệt…">
                    Xác minh doanh nghiệp
                  </SubmitButton>
                </form>

                <form action={reviewVerificationAction} className="rounded-lg border border-red-200 bg-red-50/60 p-4">
                  <input type="hidden" name="companyId" value={company.id} />
                  <input type="hidden" name="decision" value="REJECT" />
                  <label htmlFor={`reject-note-${company.id}`} className={labelClass}>
                    Lý do từ chối (bắt buộc)
                  </label>
                  <textarea
                    id={`reject-note-${company.id}`}
                    name="note"
                    rows={2}
                    required
                    minLength={3}
                    maxLength={500}
                    className={`${inputClass} bg-white`}
                    placeholder="Nêu rõ thông tin cần bổ sung hoặc điều chỉnh."
                  />
                  <SubmitButton className={`${dangerButton} mt-3`} pendingLabel="Đang gửi…">
                    Từ chối hồ sơ
                  </SubmitButton>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="mt-8">
        <h2 className="text-base font-semibold text-forest-950">Quyết định gần đây</h2>
        {recent.length ? (
          <div className={`${cardClass} mt-3 divide-y divide-sand-100 p-2`}>
            {recent.map((company) => (
              <div key={company.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-charcoal/85">{company.name}</p>
                  <p className="text-xs text-charcoal/50">{company.user.fullName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Pill tone={company.verificationStatus === "VERIFIED" ? "green" : "red"}>
                    {VERIFICATION_LABELS[company.verificationStatus as VerificationStatus] ?? company.verificationStatus}
                  </Pill>
                  <span className="text-xs text-charcoal/45">{formatDate(company.updatedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-charcoal/55">Chưa có quyết định nào.</p>
        )}
      </section>
    </div>
  );
}
