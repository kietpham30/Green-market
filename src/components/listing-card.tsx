import Image from "next/image";
import Link from "next/link";
import { CheckCircle, MapPin, Package } from "@/components/icons";
import { Pill } from "@/components/pill";
import { AVAILABILITY_LABELS, categoryImage, type Availability } from "@/lib/constants";
import { formatPrice, formatQuantity, pricePerKg } from "@/lib/format";
import type { ListingCardData } from "@/lib/types";

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const image = listing.images[0]?.url ?? categoryImage(listing.category.slug);
  const perKg = pricePerKg(listing.price, listing.unit);
  const availability = listing.availability as Availability;
  const company = listing.supplier.company;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sand-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-forest-600/30 hover:shadow-lg">
      <Link href={`/listings/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-sand-100">
        <Image
          src={image}
          alt={listing.title}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-forest-900 shadow-sm">
          {listing.category.name}
        </span>
        {availability !== "AVAILABLE" ? (
          <span className="absolute right-3 top-3">
            <Pill tone={availability === "LIMITED" ? "amber" : "gray"}>{AVAILABILITY_LABELS[availability]}</Pill>
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {listing.type ? (
          <p className="text-xs font-medium uppercase tracking-wide text-forest-700">{listing.type.name}</p>
        ) : null}
        <Link href={`/listings/${listing.id}`}>
          <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-forest-950 transition hover:text-forest-700">
            {listing.title}
          </h3>
        </Link>

        <div className="mt-3">
          <p className="text-lg font-bold text-forest-900">{formatPrice(listing.price, listing.unit)}</p>
          <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-charcoal/55">
            {listing.price != null && listing.priceNegotiable ? <span>Thương lượng</span> : null}
            {listing.unit === "tấn" && perKg != null ? <span>≈ {formatQuantity(perKg, "đ/kg")}</span> : null}
          </div>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-charcoal/65">
          <Package /> {formatQuantity(listing.quantity, listing.unit)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-sand-100 pt-3 text-xs">
          <span className="flex shrink-0 items-center gap-1 text-charcoal/60">
            <MapPin /> {listing.province}
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-charcoal/80">
            <span className="truncate">{company?.name ?? listing.supplier.fullName}</span>
            {company?.verificationStatus === "VERIFIED" ? (
              <CheckCircle className="h-3.5 w-3.5 shrink-0 text-leaf-600" />
            ) : null}
          </span>
        </div>
      </div>
    </article>
  );
}
