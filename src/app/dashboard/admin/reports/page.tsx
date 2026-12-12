import type { Metadata } from "next";
import Link from "next/link";
import { moderateListingAction, resolveReportAction } from "@/actions/admin";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { REPORT_STATUS_LABELS } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { reportTone } from "@/lib/tones";
import { cardClass, dangerButton, inputClass, primaryButton, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Báo cáo tin đăng" };

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "OPEN", label: "Đang mở" },
  { key: "RESOLVED", label: "Đã xử lý" },
  { key: "DISMISSED", label: "Đã bỏ qua" },
];

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; status?: string }>;
}) {
  await requireRole("ADMIN");
  const query = await searchParams;
  const status = ["OPEN", "RESOLVED", "DISMISSED"].includes(query.status ?? "") ? query.status : undefined;

  const [reports, counts] = await Promise.all([
    db.report.findMany({
      where: status ? { status } : {},
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            moderationStatus: true,
            supplierId: true,
            supplier: { select: { fullName: true, company: { select: { name: true } } } },
          },
        },
        reporter: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.report.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  if (!status) {
    reports.sort((a, b) => Number(b.status === "OPEN") - Number(a.status === "OPEN"));
  }

  const countMap = new Map(counts.map((item) => [item.status, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);
  const returnTo = status ? `/dashboard/admin/reports?status=${status}` : "/dashboard/admin/reports";

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-forest-950">Báo cáo tin đăng</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Xem xét báo cáo từ người dùng. Nếu tin vi phạm, ẩn tin trước rồi đánh dấu báo cáo đã xử lý. Ghi lại kết luận để
        lưu vết.
      </p>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const tabCount = tab.key ? countMap.get(tab.key) ?? 0 : total;
          const active = (tab.key || undefined) === status;
          return (
            <Link
              key={tab.label}
              href={tab.key ? `/dashboard/admin/reports?status=${tab.key}` : "/dashboard/admin/reports"}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "border-forest-800 bg-forest-800 text-white"
                  : "border-sand-200 bg-white text-charcoal/70 hover:border-forest-600/40"
              }`}
            >
              {tab.label} ({tabCount})
            </Link>
          );
        })}
      </div>

      {reports.length === 0 ? (
        <div className={`${cardClass} mt-6 p-8 text-sm text-charcoal/60`}>Không có báo cáo nào trong nhóm này.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {reports.map((report) => {
            const company = report.listing.supplier.company;
            const resolved = report.status !== "OPEN";
            return (
              <article key={report.id} className={`${cardClass} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-charcoal/85">{report.reason}</p>
                    <Link
                      href={`/listings/${report.listing.id}`}
                      className="mt-0.5 block truncate text-base font-semibold text-forest-950 hover:underline"
                    >
                      {report.listing.title}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/55">
                      {company?.name ?? report.listing.supplier.fullName} · báo cáo bởi {report.reporter.fullName} ·{" "}
                      {formatDate(report.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone={report.listing.moderationStatus === "HIDDEN" ? "red" : "gray"}>
                      {report.listing.moderationStatus === "HIDDEN" ? "Tin đã bị ẩn" : "Tin đang hiển thị"}
                    </Pill>
                    <Pill tone={reportTone(report.status)}>
                      {REPORT_STATUS_LABELS[report.status] ?? report.status}
                    </Pill>
                  </div>
                </div>

                {report.details ? (
                  <p className="mt-3 whitespace-pre-line rounded-lg bg-sand-50 px-4 py-3 text-sm leading-relaxed text-charcoal/75">
                    {report.details}
                  </p>
                ) : null}

                {resolved ? (
                  <div className="mt-3 text-xs text-charcoal/55">
                    Kết luận{report.resolvedAt ? ` · ${formatDate(report.resolvedAt)}` : ""}:{" "}
                    {report.resolutionNote ?? "Không ghi chú"}
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    {report.listing.moderationStatus === "VISIBLE" ? (
                      <form action={moderateListingAction} className="rounded-lg border border-red-200 bg-red-50/50 p-4">
                        <input type="hidden" name="listingId" value={report.listing.id} />
                        <input type="hidden" name="action" value="hide" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <p className="text-sm font-semibold text-red-900">Ẩn tin đăng này</p>
                        <input
                          name="note"
                          maxLength={500}
                          className={`${inputClass} mt-2 bg-white py-1.5 text-xs`}
                          placeholder="Lý do ẩn, ví dụ: Hình ảnh không đúng thực tế."
                        />
                        <ConfirmSubmit
                          className={`${dangerButton} mt-2 w-full px-3 py-1.5 text-xs`}
                          message="Ẩn tin đăng này khỏi thị trường công khai?"
                        >
                          Ẩn tin đăng
                        </ConfirmSubmit>
                      </form>
                    ) : (
                      <div className="rounded-lg border border-sand-200 bg-sand-50 p-4 text-sm text-charcoal/60">
                        Tin đã bị ẩn khỏi thị trường. Bạn có thể đánh dấu báo cáo đã xử lý.
                      </div>
                    )}

                    <form action={resolveReportAction} className="rounded-lg border border-sand-200 bg-white p-4">
                      <input type="hidden" name="reportId" value={report.id} />
                      <label htmlFor={`resolution-${report.id}`} className="text-sm font-semibold text-charcoal/70">
                        Kết luận xử lý
                      </label>
                      <textarea
                        id={`resolution-${report.id}`}
                        name="note"
                        rows={3}
                        maxLength={500}
                        className={`${inputClass} mt-2`}
                        placeholder="Mô tả ngắn cách xử lý hoặc lý do bỏ qua."
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        <SubmitButton
                          name="decision"
                          value="RESOLVED"
                          className={`${primaryButton} px-3.5 py-2 text-xs`}
                          pendingLabel="Đang lưu…"
                        >
                          Đã xử lý
                        </SubmitButton>
                        <SubmitButton
                          name="decision"
                          value="DISMISSED"
                          className={`${secondaryButton} px-3.5 py-2 text-xs`}
                          pendingLabel="Đang lưu…"
                        >
                          Bỏ qua báo cáo
                        </SubmitButton>
                      </div>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
