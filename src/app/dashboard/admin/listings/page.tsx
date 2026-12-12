import type { Metadata } from "next";
import Link from "next/link";
import { moderateListingAction } from "@/actions/admin";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { LISTING_STATUS_LABELS, type ListingStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatPrice, formatQuantity } from "@/lib/format";
import { listingTone } from "@/lib/tones";
import { cardClass, dangerButton, inputClass, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Kiểm duyệt tin đăng" };

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "VISIBLE", label: "Đang hiển thị" },
  { key: "HIDDEN", label: "Đã ẩn" },
];

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; moderation?: string }>;
}) {
  await requireRole("ADMIN");
  const query = await searchParams;
  const moderation = query.moderation === "VISIBLE" || query.moderation === "HIDDEN" ? query.moderation : undefined;

  const [listings, counts] = await Promise.all([
    db.listing.findMany({
      where: {
        status: { in: ["ACTIVE", "ARCHIVED"] },
        ...(moderation ? { moderationStatus: moderation } : {}),
      },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: true,
        supplier: { include: { company: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 60,
    }),
    db.listing.groupBy({
      by: ["moderationStatus"],
      where: { status: { in: ["ACTIVE", "ARCHIVED"] } },
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(counts.map((item) => [item.moderationStatus, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);
  const returnTo = moderation ? `/dashboard/admin/listings?moderation=${moderation}` : "/dashboard/admin/listings";

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-forest-950">Kiểm duyệt tin đăng</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Ẩn tin vi phạm khỏi thị trường công khai. Nhà cung cấp vẫn thấy tin trong bảng điều khiển kèm lý do. Khi ẩn,
        hãy ghi lý do cụ thể.
      </p>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const tabCount = tab.key ? countMap.get(tab.key) ?? 0 : total;
          const active = (tab.key || undefined) === moderation;
          return (
            <Link
              key={tab.label}
              href={tab.key ? `/dashboard/admin/listings?moderation=${tab.key}` : "/dashboard/admin/listings"}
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

      {listings.length === 0 ? (
        <div className={`${cardClass} mt-6 p-8 text-sm text-charcoal/60`}>Không có tin đăng nào trong nhóm này.</div>
      ) : (
        <div className="mt-6 space-y-4">
          {listings.map((listing) => {
            const company = listing.supplier.company;
            return (
              <article key={listing.id} className={`${cardClass} p-4 sm:p-5`}>
                <div className="flex flex-col gap-4 lg:flex-row">
                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:w-32">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0].url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-charcoal/40">Chưa có ảnh</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone={listingTone(listing.status)}>
                        {LISTING_STATUS_LABELS[listing.status as ListingStatus] ?? listing.status}
                      </Pill>
                      <Pill tone={listing.moderationStatus === "HIDDEN" ? "red" : "green"}>
                        {listing.moderationStatus === "HIDDEN" ? "Đã ẩn" : "Đang hiển thị"}
                      </Pill>
                      {listing.availability !== "AVAILABLE" ? (
                        <Pill tone="amber">{listing.availability === "LIMITED" ? "Số lượng có hạn" : "Tạm hết hàng"}</Pill>
                      ) : null}
                    </div>
                    <Link
                      href={`/listings/${listing.id}`}
                      className="mt-1.5 block text-base font-semibold text-forest-950 hover:underline"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/55">
                      {company ? (
                        <Link href={`/suppliers/${listing.supplierId}`} className="font-medium hover:text-forest-800">
                          {company.name}
                        </Link>
                      ) : (
                        listing.supplier.fullName
                      )}{" "}
                      · {listing.category.name} · cập nhật {formatDate(listing.updatedAt)}
                    </p>
                    <p className="mt-2 text-sm text-charcoal/70">
                      {formatQuantity(listing.quantity, listing.unit)} · {formatPrice(listing.price, listing.unit)}
                    </p>
                    {listing.moderationStatus === "HIDDEN" && listing.moderationNote ? (
                      <p className="mt-2 rounded-md bg-red-50 px-3 py-1.5 text-xs text-red-800">
                        Lý do ẩn: {listing.moderationNote}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 lg:w-64">
                    {listing.moderationStatus === "VISIBLE" ? (
                      <form action={moderateListingAction} className="rounded-lg border border-red-200 bg-red-50/50 p-3">
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="action" value="hide" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <label htmlFor={`hide-note-${listing.id}`} className="text-xs font-medium text-charcoal/60">
                          Lý do ẩn
                        </label>
                        <input
                          id={`hide-note-${listing.id}`}
                          name="note"
                          maxLength={500}
                          className={`${inputClass} mt-1 bg-white py-1.5 text-xs`}
                          placeholder="Ví dụ: Hình ảnh không đúng thực tế."
                        />
                        <ConfirmSubmit
                          className={`${dangerButton} mt-2 w-full px-3 py-1.5 text-xs`}
                          message="Ẩn tin đăng này khỏi thị trường công khai?"
                        >
                          Ẩn tin đăng
                        </ConfirmSubmit>
                      </form>
                    ) : (
                      <form action={moderateListingAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="action" value="unhide" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <SubmitButton className={`${secondaryButton} w-full px-3 py-2 text-xs`} pendingLabel="Đang mở…">
                          Hiển thị lại
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {listings.length === 60 ? (
        <p className="mt-4 text-xs text-charcoal/45">Đang hiển thị 60 tin gần cập nhật nhất. Dùng bộ lọc để thu hẹp.</p>
      ) : null}
    </div>
  );
}
