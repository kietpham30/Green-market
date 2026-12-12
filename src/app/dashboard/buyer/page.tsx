import type { Metadata } from "next";
import Link from "next/link";
import { closeQuoteAction } from "@/actions/quotes";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { VerificationBadge } from "@/components/verification-badge";
import { requireRole } from "@/lib/auth";
import { QUOTE_STATUS_LABELS, type QuoteStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatQuantity, formatVnd } from "@/lib/format";
import { quoteTone } from "@/lib/tones";
import { cardClass, dangerButton, primaryButton, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Yêu cầu đã gửi" };

const TABS: { key: string; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "PENDING", label: "Chờ phản hồi" },
  { key: "RESPONDED", label: "Đã phản hồi" },
  { key: "ACCEPTED", label: "Đã chấp nhận" },
  { key: "DECLINED", label: "Từ chối" },
  { key: "CLOSED", label: "Đã đóng" },
];

export default async function BuyerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; status?: string }>;
}) {
  const user = await requireRole("BUYER", "BOTH");
  const query = await searchParams;
  const status = ["PENDING", "RESPONDED", "ACCEPTED", "DECLINED", "CLOSED"].includes(query.status ?? "")
    ? query.status
    : undefined;

  const [quotes, counts] = await Promise.all([
    db.quoteRequest.findMany({
      where: { buyerId: user.id, ...(status ? { status } : {}) },
      include: {
        listing: {
          select: {
            id: true,
            title: true,
            supplier: { include: { company: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.quoteRequest.groupBy({ by: ["status"], where: { buyerId: user.id }, _count: { _all: true } }),
  ]);

  const countMap = new Map(counts.map((item) => [item.status, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Yêu cầu đã gửi</h1>
          <p className="mt-1 text-sm text-charcoal/60">Theo dõi phản hồi từ nhà cung cấp và quản lý từng yêu cầu.</p>
        </div>
        <Link href="/marketplace" className={primaryButton}>
          Tìm vật liệu
        </Link>
      </div>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      {!user.company ? (
        <div className="mt-4 rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Bạn chưa có hồ sơ doanh nghiệp.</p>
          <p className="mt-1">Hoàn thiện hồ sơ để gửi yêu cầu báo giá và tăng độ tin cậy với nhà cung cấp.</p>
          <Link href="/dashboard/profile" className={`${primaryButton} mt-3 bg-amber-700 hover:bg-amber-600`}>
            Hoàn thiện hồ sơ
          </Link>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const tabCount = tab.key ? countMap.get(tab.key) ?? 0 : total;
          const active = (tab.key || undefined) === status;
          return (
            <Link
              key={tab.label}
              href={tab.key ? `/dashboard/buyer?status=${tab.key}` : "/dashboard/buyer"}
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

      {quotes.length === 0 ? (
        <div className={`${cardClass} mt-6 p-10 text-center`}>
          <p className="text-lg font-semibold text-forest-950">Chưa có yêu cầu báo giá nào</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/60">
            Duyệt thị trường, chọn vật liệu phù hợp và gửi yêu cầu báo giá trực tiếp đến nhà cung cấp.
          </p>
          <Link href="/marketplace" className={`${primaryButton} mt-5`}>
            Khám phá thị trường
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {quotes.map((quote) => {
            const supplierCompany = quote.listing.supplier.company;
            const supplierName = supplierCompany?.name ?? quote.listing.supplier.fullName;
            return (
              <article key={quote.id} className={`${cardClass} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/listings/${quote.listing.id}`}
                      className="text-base font-semibold text-forest-950 hover:underline"
                    >
                      {quote.listing.title}
                    </Link>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-charcoal/55">
                      <span>Nhà cung cấp:</span>
                      {supplierCompany ? (
                        <Link href={`/suppliers/${quote.listing.supplier.id}`} className="font-medium text-forest-800 hover:underline">
                          {supplierName}
                        </Link>
                      ) : (
                        <span>{supplierName}</span>
                      )}
                      {supplierCompany ? <VerificationBadge status={supplierCompany.verificationStatus} size="sm" /> : null}
                      <span>· Gửi {formatDate(quote.createdAt)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Pill tone={quoteTone(quote.status)}>
                      {QUOTE_STATUS_LABELS[quote.status as QuoteStatus] ?? quote.status}
                    </Pill>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-sand-50 px-4 py-3 text-sm text-charcoal/85">
                  <p>
                    <span className="font-medium">Bạn yêu cầu:</span> {formatQuantity(quote.quantity, quote.unit)}
                    <span className="mx-2 text-charcoal/30">|</span>
                    <span className="font-medium">Giá mục tiêu:</span>{" "}
                    {quote.targetPrice != null ? `${formatVnd(quote.targetPrice)}/${quote.unit}` : "Không nêu"}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal/75">{quote.message}</p>
                </div>

                {quote.response ? (
                  <div className="mt-3 rounded-lg border border-leaf-100 bg-leaf-100/40 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-forest-800">
                      Phản hồi từ nhà cung cấp{quote.respondedAt ? ` · ${formatDate(quote.respondedAt)}` : ""}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{quote.response}</p>
                  </div>
                ) : quote.status === "PENDING" ? (
                  <p className="mt-3 text-xs text-charcoal/50">Đang chờ nhà cung cấp phản hồi.</p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <Link href={`/listings/${quote.listing.id}`} className={`${secondaryButton} px-3.5 py-2 text-xs`}>
                    Xem tin đăng
                  </Link>
                  {quote.status !== "CLOSED" ? (
                    <form action={closeQuoteAction}>
                      <input type="hidden" name="quoteId" value={quote.id} />
                      <ConfirmSubmit
                        className={`${dangerButton} px-3.5 py-2 text-xs`}
                        message="Đóng yêu cầu này? Nhà cung cấp sẽ không phản hồi thêm. Bạn có thể gửi yêu cầu mới cho tin đăng này sau."
                      >
                        Đóng yêu cầu
                      </ConfirmSubmit>
                    </form>
                  ) : (
                    <span className="text-xs text-charcoal/45">Yêu cầu đã đóng</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
