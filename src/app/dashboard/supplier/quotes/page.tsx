import type { Metadata } from "next";
import Link from "next/link";
import { QuoteResponseForm } from "@/components/forms/quote-response-form";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { VerificationBadge } from "@/components/verification-badge";
import { requireRole } from "@/lib/auth";
import { QUOTE_STATUS_LABELS, type QuoteStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatQuantity, formatVnd } from "@/lib/format";
import { quoteTone } from "@/lib/tones";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Yêu cầu báo giá" };

const TABS: { key: string; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "PENDING", label: "Chờ phản hồi" },
  { key: "RESPONDED", label: "Đã phản hồi" },
  { key: "ACCEPTED", label: "Đã chấp nhận" },
  { key: "DECLINED", label: "Từ chối" },
  { key: "CLOSED", label: "Đã đóng" },
];

export default async function SupplierQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; status?: string }>;
}) {
  const user = await requireRole("SUPPLIER", "BOTH");
  const query = await searchParams;
  const status = ["PENDING", "RESPONDED", "ACCEPTED", "DECLINED", "CLOSED"].includes(query.status ?? "")
    ? query.status
    : undefined;

  const [quotes, counts] = await Promise.all([
    db.quoteRequest.findMany({
      where: { supplierId: user.id, ...(status ? { status } : {}) },
      include: {
        listing: { select: { id: true, title: true } },
        buyer: { include: { company: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.quoteRequest.groupBy({ by: ["status"], where: { supplierId: user.id }, _count: { _all: true } }),
  ]);

  const countMap = new Map(counts.map((item) => [item.status, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-forest-950">Yêu cầu báo giá</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Người mua gửi yêu cầu trực tiếp từ tin đăng của bạn. Hãy phản hồi rõ về giá, khối lượng đáp ứng và thời gian
        giao hàng để tăng cơ hội chốt đơn.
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
              href={tab.key ? `/dashboard/supplier/quotes?status=${tab.key}` : "/dashboard/supplier/quotes"}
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
          <p className="text-lg font-semibold text-forest-950">Chưa có yêu cầu báo giá</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/60">
            Tin đăng có thông số cụ thể, ảnh thực tế và giá tham khảo rõ ràng sẽ nhận được nhiều yêu cầu hơn.
          </p>
          <Link href="/dashboard/supplier/listings" className="mt-4 inline-block text-sm font-semibold text-forest-800 hover:underline">
            Quản lý tin đăng →
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {quotes.map((quote) => {
            const company = quote.buyer.company;
            return (
              <article key={quote.id} className={`${cardClass} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-forest-950">
                        {company?.name ?? quote.buyer.fullName}
                      </p>
                      {company ? <VerificationBadge status={company.verificationStatus} size="sm" /> : null}
                      <Pill tone={quoteTone(quote.status)}>
                        {QUOTE_STATUS_LABELS[quote.status as QuoteStatus] ?? quote.status}
                      </Pill>
                    </div>
                    <p className="mt-1 text-xs text-charcoal/55">
                      Gửi {formatDate(quote.createdAt)} · Người liên hệ: {quote.buyer.fullName}
                      {company ? ` · ${company.province}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/listings/${quote.listing.id}`}
                    className="text-sm font-semibold text-forest-800 hover:underline"
                  >
                    Xem tin đăng →
                  </Link>
                </div>

                <div className="mt-3 rounded-lg bg-sand-50 px-4 py-3 text-sm">
                  <p className="text-charcoal/85">
                    <span className="font-medium">Khối lượng cần:</span> {formatQuantity(quote.quantity, quote.unit)}
                    <span className="mx-2 text-charcoal/30">|</span>
                    <span className="font-medium">Giá mục tiêu:</span>{" "}
                    {quote.targetPrice != null ? `${formatVnd(quote.targetPrice)}/${quote.unit}` : "Không nêu"}
                  </p>
                  <p className="mt-1 text-xs text-charcoal/55">Tin đăng: {quote.listing.title}</p>
                </div>

                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/45">Lời nhắn của người mua</p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{quote.message}</p>
                </div>

                {quote.response ? (
                  <div className="mt-3 rounded-lg border border-leaf-100 bg-leaf-100/40 px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-forest-800">
                      Phản hồi của bạn {quote.respondedAt ? `· ${formatDate(quote.respondedAt)}` : ""}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{quote.response}</p>
                  </div>
                ) : null}

                {quote.status === "CLOSED" ? (
                  <p className="mt-3 text-xs text-charcoal/50">Người mua đã đóng yêu cầu này.</p>
                ) : quote.status === "DECLINED" ? (
                  <p className="mt-3 text-xs text-charcoal/50">
                    Bạn đã từ chối yêu cầu. Nếu tình hình thay đổi, người mua có thể gửi yêu cầu mới.
                  </p>
                ) : (
                  <QuoteResponseForm
                    quoteId={quote.id}
                    initialResponse={quote.response ?? ""}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
