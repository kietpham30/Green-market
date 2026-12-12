import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteListingImageAction } from "@/actions/listings";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashBanner } from "@/components/flash-banner";
import { ListingForm, type ListingFormCategory } from "@/components/forms/listing-form";
import { Pill } from "@/components/pill";
import { requireRole } from "@/lib/auth";
import { LISTING_STATUS_LABELS, type ListingStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { getCategoriesWithTypes } from "@/lib/marketplace";
import { listingTone } from "@/lib/tones";
import { cardClass, dangerButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Chỉnh sửa tin đăng" };

export default async function EditListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireRole("SUPPLIER", "BOTH");
  const { id } = await params;
  const query = await searchParams;

  const listing = await db.listing.findFirst({
    where: { id, supplierId: user.id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      attributes: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!listing) notFound();

  const categories = await getCategoriesWithTypes();
  const categoryOptions: ListingFormCategory[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    types: category.types.map((type) => ({ id: type.id, name: type.name })),
  }));

  if (!categoryOptions.some((category) => category.id === listing.categoryId)) {
    const fallback = await db.materialCategory.findUnique({
      where: { id: listing.categoryId },
      include: { types: true },
    });
    if (fallback) {
      categoryOptions.push({
        id: fallback.id,
        name: `${fallback.name} (ngừng hoạt động)`,
        types: fallback.types.map((type) => ({ id: type.id, name: type.name })),
      });
    }
  }

  return (
    <div>
      <nav className="text-xs text-charcoal/50">
        <Link href="/dashboard/supplier/listings" className="hover:text-forest-800">
          Tin đăng của tôi
        </Link>{" "}
        / <span className="text-charcoal/70">Chỉnh sửa</span>
      </nav>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Chỉnh sửa tin đăng</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-charcoal/60">
            <Pill tone={listingTone(listing.status)}>
              {LISTING_STATUS_LABELS[listing.status as ListingStatus] ?? listing.status}
            </Pill>
            {listing.moderationStatus === "HIDDEN" ? <Pill tone="red">Bị ẩn bởi quản trị</Pill> : null}
            <Link href={`/listings/${listing.id}`} className="font-medium text-forest-800 hover:underline">
              Xem tin công khai →
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      {listing.moderationStatus === "HIDDEN" ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-semibold">Tin đăng đang bị ẩn khỏi thị trường.</p>
          {listing.moderationNote ? <p className="mt-1">Ghi chú: {listing.moderationNote}</p> : null}
          <p className="mt-1">Bạn vẫn có thể chỉnh sửa; hãy liên hệ quản trị viên nếu cần hiển thị lại.</p>
        </div>
      ) : null}

      {listing.images.length ? (
        <section className={`${cardClass} mb-6 p-5`}>
          <h2 className="text-base font-semibold text-forest-950">Ảnh hiện có</h2>
          <p className="mt-1 text-xs text-charcoal/50">Xóa ảnh không phù hợp. Ảnh mới tải lên sẽ được thêm vào cuối.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {listing.images.map((image) => (
              <div key={image.id} className="group relative overflow-hidden rounded-lg border border-sand-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="" className="aspect-square w-full object-cover" />
                <form action={deleteListingImageAction} className="absolute inset-x-2 bottom-2 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                  <input type="hidden" name="listingId" value={listing.id} />
                  <input type="hidden" name="imageId" value={image.id} />
                  <ConfirmSubmit
                    className={`${dangerButton} w-full bg-white/95 px-2 py-1.5 text-xs`}
                    message="Xóa ảnh này khỏi tin đăng?"
                  >
                    Xóa ảnh
                  </ConfirmSubmit>
                </form>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <ListingForm
        mode="edit"
        categories={categoryOptions}
        defaults={{
          id: listing.id,
          title: listing.title,
          categoryId: listing.categoryId,
          typeId: listing.typeId ?? "",
          description: listing.description,
          quantity: String(listing.quantity),
          unit: listing.unit,
          price: listing.price != null ? String(listing.price) : "",
          priceNegotiable: listing.priceNegotiable,
          minOrderQuantity: listing.minOrderQuantity != null ? String(listing.minOrderQuantity) : "",
          moisture: listing.moisture != null ? String(listing.moisture) : "",
          packaging: listing.packaging ?? "",
          supplyFrequency: listing.supplyFrequency ?? "",
          applications: listing.applications ?? "",
          availability: listing.availability,
          province: listing.province,
          district: listing.district ?? "",
          deliveryNote: listing.deliveryNote ?? "",
          attributes: listing.attributes.map((attribute) => ({ label: attribute.label, value: attribute.value })),
          imageCount: listing.images.length,
        }}
      />
    </div>
  );
}
