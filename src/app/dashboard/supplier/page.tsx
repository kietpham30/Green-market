import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Eye, Package, Quote, ShieldCheck } from "@/components/icons";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { VerificationBadge } from "@/components/verification-badge";
import { requireRole } from "@/lib/auth";
import { canBuy, LISTING_STATUS_LABELS, QUOTE_STATUS_LABELS, type QuoteStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatNumber, formatQuantity } from "@/lib/format";
import { listingTone, quoteTone } from "@/lib/tones";
import { cardClass, primaryButton, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Tổng quan nhà cung cấp" };

export default async function SupplierDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireRole("SUPPLIER", "BOTH");
  const query = await searchParams;

  const supplierId = user.id;
  const [activeCount, draftCount, hiddenCount, views, pendingQuotes, recentQuotes, recentListings] =
    await Promise.all([
      db.listing.count({ where: { supplierId, status: "ACTIVE", moderationStatus: "VISIBLE" } }),
      db.listing.count({ where: { supplierId, status: "DRAFT" } }),
      db.listing.count({ where: { supplierId, moderationStatus: "HIDDEN" } }),
      db.listing.aggregate({ where: { supplierId }, _sum: { viewCount: true } }),
      db.quoteRequest.count({ where: { supplierId, status: "PENDING" } }),
      db.quoteRequest.findMany({
        where: { supplierId },
        include: {
          listing: { select: { id: true, title: true } },
          buyer: { include: { company: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      db.listing.findMany({
        where: { supplierId },
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: true,
        },
        orderBy: { updatedAt: "desc" },
        take: 4,
      }),
    ]);

  const company = user.company;

  const stats = [
    { label: "Tin đang mở", value: formatNumber(activeCount), hint: `${draftCount} bản nháp`, icon: <Package /> },
    { label: "Tổng lượt xem", value: formatNumber(views._sum.viewCount ?? 0), hint: "Trên tất cả tin đăng", icon: <Eye /> },
    { label: "Báo giá chờ xử lý", value: formatNumber(pendingQuotes), hint: "Cần phản hồi", icon: <Quote /> },
    { label: "Tin bị ẩn", value: formatNumber(hiddenCount), hint: "Bởi quản trị viên", icon: <ShieldCheck /> },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Tổng quan nhà cung cấp</h1>
          <p className="mt-1 text-sm text-charcoal/60">
            {company ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                {company.name} <VerificationBadge status={company.verificationStatus} />
              </span>
            ) : (
              "Hoàn thiện hồ sơ doanh nghiệp để bắt đầu đăng tin."
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/supplier/listings/new" className={primaryButton}>
            Đăng tin mới
          </Link>
          <Link href="/marketplace" className={secondaryButton}>
            Xem thị trường
          </Link>
        </div>
      </div>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      {!company ? (
        <div className="mt-4 rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">Bạn chưa có hồ sơ doanh nghiệp.</p>
          <p className="mt-1">Cần hoàn thiện hồ sơ trước khi đăng tin. Hồ sơ giúp người mua đánh giá độ tin cậy.</p>
          <Link href="/dashboard/profile" className={`${primaryButton} mt-3 bg-amber-700 hover:bg-amber-600`}>
            Hoàn thiện hồ sơ
          </Link>
        </div>
      ) : company.verificationStatus !== "VERIFIED" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-sand-200 bg-white px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            <span className="text-charcoal/70">
              {company.verificationStatus === "PENDING"
                ? "Hồ sơ xác minh đang chờ quản trị viên xem xét."
                : "Doanh nghiệp chưa được xác minh — hoàn thiện hồ sơ để tăng độ tin cậy với người mua."}
            </span>
          </div>
          {company.verificationStatus !== "PENDING" ? (
            <Link href="/dashboard/profile" className="font-semibold text-forest-800 hover:underline">
              Gửi xác minh →
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wide text-charcoal/45">{stat.label}</p>
              <span className="text-forest-700">{stat.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-forest-900">{stat.value}</p>
            <p className="mt-1 text-xs text-charcoal/50">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-forest-950">Báo giá gần đây</h2>
            <Link href="/dashboard/supplier/quotes" className="text-sm font-semibold text-forest-800 hover:underline">
              Xem tất cả
            </Link>
          </div>

          {recentQuotes.length ? (
            <ul className="mt-4 divide-y divide-sand-100">
              {recentQuotes.map((quote) => (
                <li key={quote.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-charcoal/85">
                        {quote.buyer.company?.name ?? quote.buyer.fullName}
                      </p>
                      <Link
                        href={`/listings/${quote.listing.id}`}
                        className="mt-0.5 block truncate text-xs text-charcoal/55 hover:text-forest-800"
                      >
                        {quote.listing.title}
                      </Link>
                    </div>
                    <Pill tone={quoteTone(quote.status)}>{QUOTE_STATUS_LABELS[quote.status as QuoteStatus] ?? quote.status}</Pill>
                  </div>
                  <p className="mt-1.5 text-xs text-charcoal/50">
                    {formatQuantity(quote.quantity, quote.unit)} · {formatDate(quote.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-charcoal/55">
              Chưa có yêu cầu báo giá nào. Tin đăng đầy đủ thông số và ảnh thực tế sẽ giúp tăng khả năng được
              liên hệ.
            </p>
          )}
        </section>

        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-forest-950">Tin đăng gần đây</h2>
            <Link href="/dashboard/supplier/listings" className="text-sm font-semibold text-forest-800 hover:underline">
              Quản lý tin
            </Link>
          </div>

          {recentListings.length ? (
            <ul className="mt-4 divide-y divide-sand-100">
              {recentListings.map((listing) => (
                <li key={listing.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-sand-100">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0].url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-charcoal/40">No ảnh</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="block truncate text-sm font-medium text-charcoal/85 hover:text-forest-800"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-charcoal/50">
                      {listing.category.name} · cập nhật {formatDate(listing.updatedAt)}
                    </p>
                  </div>
                  <Pill tone={listingTone(listing.status)}>{LISTING_STATUS_LABELS[listing.status as keyof typeof LISTING_STATUS_LABELS] ?? listing.status}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-lg bg-sand-50 p-4 text-sm text-charcoal/60">
              Chưa có tin đăng.{" "}
              <Link href="/dashboard/supplier/listings/new" className="font-semibold text-forest-800 hover:underline">
                Đăng tin đầu tiên →
              </Link>
            </div>
          )}
        </section>
      </div>

      {canBuy(user.role) ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-white p-5">
          <div>
            <p className="text-sm font-semibold text-forest-950">Bạn cũng đang tìm mua vật liệu?</p>
            <p className="mt-1 text-sm text-charcoal/60">Theo dõi các yêu cầu báo giá bạn đã gửi với vai trò người mua.</p>
          </div>
          <Link href="/dashboard/buyer" className={secondaryButton}>
            Xem yêu cầu đã gửi <ArrowRight />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
