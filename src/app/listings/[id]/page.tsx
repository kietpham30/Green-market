import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, MapPin, ShieldCheck } from "@/components/icons";
import { FlashBanner } from "@/components/flash-banner";
import { ImageGallery } from "@/components/image-gallery";
import { Pill } from "@/components/pill";
import { QuoteForm } from "@/components/forms/quote-form";
import { ReportForm } from "@/components/forms/report-form";
import { VerificationBadge } from "@/components/verification-badge";
import { getCurrentUser } from "@/lib/auth";
import {
  AVAILABILITY_LABELS,
  categoryImage,
  SUPPLY_FREQUENCY_LABELS,
  type Availability,
  type SupplyFrequency,
} from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatNumber, formatPrice, formatQuantity, pricePerKg } from "@/lib/format";
import { cardClass, pageContainer, primaryButton, secondaryButton } from "@/lib/ui";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const listing = await db.listing.findUnique({ where: { id }, select: { title: true, description: true } });
  if (!listing) return { title: "Không tìm thấy tin đăng" };
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
  };
}

export default async function ListingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string | string[] }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const ok = typeof query.ok === "string" ? query.ok : undefined;

  const user = await getCurrentUser();
  const listing = await db.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      attributes: { orderBy: { sortOrder: "asc" } },
      category: true,
      type: true,
      supplier: { include: { company: true } },
    },
  });

  if (!listing || !listing.supplier.isActive) notFound();

  const isOwner = user?.id === listing.supplierId;
  const isPublic = listing.status === "ACTIVE" && listing.moderationStatus === "VISIBLE";
  if (!isPublic && !isOwner) notFound();

  const counted = isPublic && !isOwner;
  if (counted) {
    await db.listing.update({ where: { id: listing.id }, data: { viewCount: { increment: 1 } } });
  }
  const viewCount = listing.viewCount + (counted ? 1 : 0);

  const company = listing.supplier.company;
  const perKg = pricePerKg(listing.price, listing.unit);
  const availability = listing.availability as Availability;
  const frequency = listing.supplyFrequency as SupplyFrequency | null;

  const supplierListingCount = company
    ? await db.listing.count({
        where: { supplierId: listing.supplierId, status: "ACTIVE", moderationStatus: "VISIBLE" },
      })
    : 0;

  const specs = [
    { label: "Khối lượng sẵn có", value: formatQuantity(listing.quantity, listing.unit) },
    listing.minOrderQuantity != null
      ? { label: "Đặt tối thiểu", value: formatQuantity(listing.minOrderQuantity, listing.unit) }
      : null,
    listing.moisture != null ? { label: "Độ ẩm (nhà cung cấp khai báo)", value: `${listing.moisture}%` } : null,
    listing.packaging ? { label: "Đóng gói", value: listing.packaging } : null,
    frequency ? { label: "Tần suất cung ứng", value: SUPPLY_FREQUENCY_LABELS[frequency] } : null,
    { label: "Trạng thái hàng", value: AVAILABILITY_LABELS[availability] },
    listing.deliveryNote ? { label: "Giao nhận", value: listing.deliveryNote } : null,
  ].filter((item): item is { label: string; value: string } => item != null);

  return (
    <div className={`${pageContainer} py-8`}>
      <nav className="text-xs text-charcoal/50">
        <Link href="/" className="hover:text-forest-800">
          Trang chủ
        </Link>{" "}
        /{" "}
        <Link href="/marketplace" className="hover:text-forest-800">
          Thị trường
        </Link>{" "}
        /{" "}
        <Link href={`/marketplace?category=${listing.category.slug}`} className="hover:text-forest-800">
          {listing.category.name}
        </Link>{" "}
        / <span className="text-charcoal/70">{listing.title}</span>
      </nav>

      <FlashBanner code={ok} />

      {isOwner && (!isPublic || listing.moderationStatus === "HIDDEN") ? (
        <div className="mb-5 rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">
            {listing.moderationStatus === "HIDDEN"
              ? "Tin đăng đang bị quản trị viên ẩn khỏi thị trường."
              : "Tin đăng ở trạng thái bản nháp hoặc lưu trữ, người mua chưa thể nhìn thấy."}
          </p>
          {listing.moderationNote ? <p className="mt-1">Ghi chú kiểm duyệt: {listing.moderationNote}</p> : null}
          <Link href={`/dashboard/supplier/listings/${listing.id}/edit`} className={`${secondaryButton} mt-3`}>
            Chỉnh sửa tin đăng
          </Link>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="green">{listing.category.name}</Pill>
            {listing.type ? <Pill tone="gray">{listing.type.name}</Pill> : null}
            {availability !== "AVAILABLE" ? (
              <Pill tone={availability === "LIMITED" ? "amber" : "red"}>{AVAILABILITY_LABELS[availability]}</Pill>
            ) : null}
            {isOwner ? <Pill tone="forest">Tin của bạn</Pill> : null}
          </div>
          <h1 className="mt-3 max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight text-forest-950">
            {listing.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-charcoal/60">
            <span className="inline-flex items-center gap-1.5">
              <MapPin /> {listing.province}
              {listing.district ? `, ${listing.district}` : ""}
            </span>
            <span>Đăng ngày {formatDate(listing.publishedAt ?? listing.createdAt)}</span>
            <span>Cập nhật {formatDate(listing.updatedAt)}</span>
            <span className="inline-flex items-center gap-1.5">
              <Eye /> {formatNumber(viewCount)} lượt xem
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <ImageGallery
            images={listing.images.map((image) => ({ id: image.id, url: image.url, caption: image.caption }))}
            title={listing.title}
            fallback={categoryImage(listing.category.slug)}
          />

          <section className={`${cardClass} mt-6 p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-forest-950">Mô tả vật liệu</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-charcoal/75">{listing.description}</p>

            {listing.applications ? (
              <div className="mt-5 rounded-lg bg-sand-50 p-4">
                <h3 className="text-sm font-semibold text-forest-900">Ứng dụng / lĩnh vực phù hợp</h3>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-charcoal/70">
                  {listing.applications}
                </p>
              </div>
            ) : null}
            <p className="mt-4 text-xs leading-relaxed text-charcoal/45">
              Nội dung mô tả do nhà cung cấp cung cấp và không đồng nghĩa với việc RE:SOURCE xác nhận chất lượng
              vật liệu.
            </p>
          </section>

          <section className={`${cardClass} mt-6 p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-forest-950">Thông số vật liệu</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-charcoal/45">{spec.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-charcoal/85">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {listing.attributes.length ? (
              <div className="mt-5 border-t border-sand-100 pt-4">
                <h3 className="text-sm font-semibold text-forest-900">Chỉ tiêu bổ sung</h3>
                <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {listing.attributes.map((attribute) => (
                    <div key={attribute.id} className="flex items-baseline justify-between gap-4 border-b border-sand-100 pb-2">
                      <dt className="text-sm text-charcoal/60">{attribute.label}</dt>
                      <dd className="text-right text-sm font-medium text-charcoal/85">{attribute.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            <p className="mt-4 text-xs leading-relaxed text-charcoal/45">
              Thông số kỹ thuật do nhà cung cấp khai báo, chưa được kiểm định độc lập. Đề nghị xác nhận lại
              trước khi giao dịch.
            </p>
          </section>

          {company ? (
            <section className={`${cardClass} mt-6 p-5 sm:p-6`}>
              <h2 className="text-lg font-semibold text-forest-950">Nhà cung cấp</h2>
              <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/suppliers/${listing.supplier.id}`}
                    className="text-base font-semibold text-forest-900 hover:underline"
                  >
                    {company.name}
                  </Link>
                  <div className="mt-1.5">
                    <VerificationBadge status={company.verificationStatus} />
                  </div>
                  <p className="mt-2 text-sm text-charcoal/60">
                    {company.province} · {supplierListingCount} tin đang mở
                  </p>
                </div>
                <Link href={`/suppliers/${listing.supplier.id}`} className={secondaryButton}>
                  Xem hồ sơ doanh nghiệp
                </Link>
              </div>
              {company.description ? (
                <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-charcoal/70">{company.description}</p>
              ) : null}
              {user ? (
                <div className="mt-4 grid gap-2 rounded-lg bg-sand-50 p-4 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-charcoal/50">Điện thoại: </span>
                    {company.phone ? (
                      <a href={`tel:${company.phone}`} className="font-medium text-forest-800 hover:underline">
                        {company.phone}
                      </a>
                    ) : (
                      <span className="text-charcoal/60">Chưa cập nhật</span>
                    )}
                  </p>
                  <p>
                    <span className="text-charcoal/50">Website: </span>
                    {company.website ? (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="font-medium text-forest-800 hover:underline"
                      >
                        {company.website.replace(/^https?:\/\//, "")}
                      </a>
                    ) : (
                      <span className="text-charcoal/60">Chưa cập nhật</span>
                    )}
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-lg bg-sand-50 p-4 text-sm text-charcoal/60">
                  Đăng nhập để xem thông tin liên hệ doanh nghiệp và gửi yêu cầu báo giá.
                </p>
              )}
            </section>
          ) : null}

          {user && !isOwner ? <ReportForm listingId={listing.id} /> : null}
        </div>

        <aside>
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className={`${cardClass} p-5`}>
              <p className="text-xs font-medium uppercase tracking-wide text-charcoal/45">Giá chào</p>
              <p className="mt-1 text-3xl font-bold text-forest-900">{formatPrice(listing.price, listing.unit)}</p>
              <div className="mt-1 space-y-1 text-sm text-charcoal/55">
                {listing.price != null && listing.priceNegotiable ? <p>Có thể thương lượng</p> : null}
                {perKg != null && listing.unit === "tấn" ? <p>≈ {formatNumber(perKg)} đ/kg quy đổi</p> : null}
                {listing.price == null ? <p>Nhà cung cấp chưa đặt giá — hãy gửi yêu cầu báo giá.</p> : null}
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-sand-100 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-charcoal/45">Sẵn có</dt>
                  <dd className="mt-0.5 font-semibold text-charcoal/85">
                    {formatQuantity(listing.quantity, listing.unit)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-charcoal/45">Đặt tối thiểu</dt>
                  <dd className="mt-0.5 font-semibold text-charcoal/85">
                    {listing.minOrderQuantity != null
                      ? formatQuantity(listing.minOrderQuantity, listing.unit)
                      : "Thương lượng"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 rounded-lg border border-leaf-500/30 bg-leaf-100/60 p-3 text-xs leading-relaxed text-forest-800">
                <p className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck /> {company?.verificationStatus === "VERIFIED" ? "Doanh nghiệp đã xác minh" : "Kiểm tra xác minh"}
                </p>
                <p className="mt-1">
                  {company?.verificationStatus === "VERIFIED"
                    ? "Quản trị viên đã xem xét thông tin pháp lý của doanh nghiệp."
                    : "Doanh nghiệp chưa hoàn tất xác minh. Hãy xác nhận thông tin trước khi giao dịch."}
                </p>
              </div>
            </div>

            <div className={`${cardClass} p-5`}>
              <h2 className="text-base font-semibold text-forest-950">Gửi yêu cầu báo giá</h2>
              {!user ? (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                    Đăng nhập bằng tài khoản doanh nghiệp để gửi nhu cầu khối lượng, giá và thời gian giao hàng.
                  </p>
                  <Link href={`/login?next=/listings/${listing.id}`} className={`${primaryButton} mt-4 w-full`}>
                    Đăng nhập để gửi báo giá
                  </Link>
                  <p className="mt-2 text-center text-xs text-charcoal/50">
                    Chưa có tài khoản?{" "}
                    <Link href="/register" className="font-semibold text-forest-800 hover:underline">
                      Đăng ký doanh nghiệp
                    </Link>
                  </p>
                </>
              ) : isOwner ? (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                    Đây là tin đăng của bạn. Quản lý yêu cầu báo giá và cập nhật thông tin vật liệu trong bảng
                    điều khiển.
                  </p>
                  <Link href="/dashboard/supplier/quotes" className={`${primaryButton} mt-4 w-full`}>
                    Xem yêu cầu báo giá
                  </Link>
                  <Link href={`/dashboard/supplier/listings/${listing.id}/edit`} className={`${secondaryButton} mt-2 w-full`}>
                    Chỉnh sửa tin đăng
                  </Link>
                </>
              ) : !user.company ? (
                <>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                    Hoàn thiện hồ sơ doanh nghiệp để gửi yêu cầu báo giá và trao đổi trực tiếp với nhà cung cấp.
                  </p>
                  <Link href="/dashboard/profile" className={`${primaryButton} mt-4 w-full`}>
                    Hoàn thiện hồ sơ doanh nghiệp
                  </Link>
                </>
              ) : !["BUYER", "BOTH"].includes(user.role) ? (
                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                  Tài khoản của bạn đang ở vai trò nhà cung cấp. Để gửi yêu cầu báo giá, hãy dùng tài khoản người
                  mua hoặc vai trò “Cả hai”.
                </p>
              ) : (
                <div className="mt-3">
                  <QuoteForm
                    listingId={listing.id}
                    unit={listing.unit}
                    suggestedQuantity={String(listing.minOrderQuantity ?? 1)}
                  />
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 text-sm leading-relaxed text-charcoal/60`}>
              <p className="font-semibold text-forest-950">Giao dịch an toàn hơn</p>
              <ul className="mt-2 space-y-1.5">
                <li>• Kiểm tra trạng thái xác minh doanh nghiệp.</li>
                <li>• Thỏa thuận rõ khối lượng, độ ẩm, tạp chất và giao nhận.</li>
                <li>• RE:SOURCE không thu phí giao dịch trong giai đoạn hiện tại.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
