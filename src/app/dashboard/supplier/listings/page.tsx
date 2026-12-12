import type { Metadata } from "next";
import Link from "next/link";
import { deleteDraftAction, setListingStatusAction } from "@/actions/listings";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashBanner } from "@/components/flash-banner";
import { Eye, Package, Plus, Quote } from "@/components/icons";
import { Pill } from "@/components/pill";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { LISTING_STATUS_LABELS, type ListingStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatNumber, formatPrice, formatQuantity } from "@/lib/format";
import { listingTone } from "@/lib/tones";
import { cardClass, dangerButton, primaryButton, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Tin đăng của tôi" };

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "ACTIVE", label: "Đang hiển thị" },
  { key: "DRAFT", label: "Bản nháp" },
  { key: "ARCHIVED", label: "Đã lưu trữ" },
];

export default async function SupplierListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; status?: string }>;
}) {
  const user = await requireRole("SUPPLIER", "BOTH");
  const query = await searchParams;
  const status = ["ACTIVE", "DRAFT", "ARCHIVED"].includes(query.status ?? "") ? query.status : undefined;

  const [listings, counts] = await Promise.all([
    db.listing.findMany({
      where: { supplierId: user.id, ...(status ? { status } : {}) },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: true,
        type: true,
        _count: { select: { quotes: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.listing.groupBy({ by: ["status"], where: { supplierId: user.id }, _count: { _all: true } }),
  ]);

  const countMap = new Map(counts.map((item) => [item.status, item._count._all]));
  const total = counts.reduce((sum, item) => sum + item._count._all, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Tin đăng của tôi</h1>
          <p className="mt-1 text-sm text-charcoal/60">Quản lý trạng thái, nội dung và ảnh của từng tin đăng.</p>
        </div>
        <Link href="/dashboard/supplier/listings/new" className={primaryButton}>
          <Plus /> Đăng tin mới
        </Link>
      </div>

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
              href={tab.key ? `/dashboard/supplier/listings?status=${tab.key}` : "/dashboard/supplier/listings"}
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
        <div className={`${cardClass} mt-6 p-10 text-center`}>
          <p className="text-lg font-semibold text-forest-950">Chưa có tin đăng nào</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/60">
            Đăng tin đầu tiên với thông số cụ thể, khối lượng và ảnh thực tế để người mua dễ đánh giá.
          </p>
          <Link href="/dashboard/supplier/listings/new" className={`${primaryButton} mt-5`}>
            Đăng tin vật liệu
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {listings.map((listing) => {
            const image = listing.images[0]?.url;
            return (
              <article key={listing.id} className={`${cardClass} p-4 sm:p-5`}>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-sand-100 sm:h-24 sm:w-32"
                  >
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-charcoal/40">Chưa có ảnh</span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone={listingTone(listing.status)}>
                        {LISTING_STATUS_LABELS[listing.status as ListingStatus] ?? listing.status}
                      </Pill>
                      {listing.moderationStatus === "HIDDEN" ? <Pill tone="red">Bị ẩn bởi quản trị</Pill> : null}
                      {listing.availability !== "AVAILABLE" ? (
                        <Pill tone="amber">
                          {listing.availability === "LIMITED" ? "Số lượng có hạn" : "Tạm hết hàng"}
                        </Pill>
                      ) : null}
                    </div>
                    <Link
                      href={`/listings/${listing.id}`}
                      className="mt-1.5 block text-base font-semibold text-forest-950 hover:underline"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-1 text-xs text-charcoal/55">
                      {listing.category.name}
                      {listing.type ? ` · ${listing.type.name}` : ""} · cập nhật {formatDate(listing.updatedAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-charcoal/70">
                      <span>{formatQuantity(listing.quantity, listing.unit)}</span>
                      <span className="font-medium text-forest-900">{formatPrice(listing.price, listing.unit)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-charcoal/50">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {formatNumber(listing.viewCount)} lượt xem
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Quote className="h-3.5 w-3.5" /> {listing._count.quotes} báo giá
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5" /> {listing.moderationStatus === "HIDDEN" ? "Không hiển thị công khai" : "Đang trên sàn"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-stretch">
                    <Link href={`/dashboard/supplier/listings/${listing.id}/edit`} className={`${secondaryButton} px-3.5 py-2 text-xs`}>
                      Chỉnh sửa
                    </Link>

                    {listing.status === "ACTIVE" ? (
                      <form action={setListingStatusAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="action" value="archive" />
                        <SubmitButton className={`${secondaryButton} w-full px-3.5 py-2 text-xs`} pendingLabel="Đang lưu…">
                          Lưu trữ
                        </SubmitButton>
                      </form>
                    ) : null}

                    {listing.status === "ARCHIVED" ? (
                      <form action={setListingStatusAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="action" value="restore" />
                        <SubmitButton className={`${secondaryButton} w-full px-3.5 py-2 text-xs`} pendingLabel="Đang mở…">
                          Hiển thị lại
                        </SubmitButton>
                      </form>
                    ) : null}

                    {listing.status === "DRAFT" ? (
                      <form action={deleteDraftAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <ConfirmSubmit
                          className={`${dangerButton} w-full px-3.5 py-2 text-xs`}
                          message="Xóa vĩnh viễn bản nháp này? Thao tác không thể hoàn tác."
                        >
                          Xóa bản nháp
                        </ConfirmSubmit>
                      </form>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
