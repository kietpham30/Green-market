import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { Pill } from "@/components/pill";
import { VerificationBadge } from "@/components/verification-badge";
import { getCurrentUser } from "@/lib/auth";
import { canSell } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { cardClass, pageContainer, secondaryButton } from "@/lib/ui";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supplier = await db.user.findUnique({ where: { id }, include: { company: true } });
  return { title: supplier?.company?.name ?? "Hồ sơ nhà cung cấp" };
}

export default async function SupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getCurrentUser();

  const supplier = await db.user.findUnique({
    where: { id },
    include: { company: true },
  });

  if (!supplier || !supplier.isActive || !supplier.company || !canSell(supplier.role)) notFound();

  const [listings, activeCount] = await Promise.all([
    db.listing.findMany({
      where: { supplierId: supplier.id, status: "ACTIVE", moderationStatus: "VISIBLE" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: true,
        type: true,
        supplier: { include: { company: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 24,
    }),
    db.listing.count({ where: { supplierId: supplier.id, status: "ACTIVE", moderationStatus: "VISIBLE" } }),
  ]);

  const company = supplier.company;
  const isSelf = viewer?.id === supplier.id;

  return (
    <div>
      <section className="border-b border-sand-200 bg-forest-900 text-white">
        <div className={`${pageContainer} py-10`}>
          <nav className="text-xs text-white/50">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>{" "}
            /{" "}
            <Link href="/marketplace" className="hover:text-white">
              Thị trường
            </Link>{" "}
            / <span className="text-white/75">Nhà cung cấp</span>
          </nav>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{company.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <VerificationBadge status={company.verificationStatus} size="md" />
                <span className="inline-flex items-center gap-1.5 text-sm text-white/70">
                  <MapPin /> {company.province}
                  {company.district ? `, ${company.district}` : ""}
                </span>
                <span className="text-sm text-white/50">Tham gia từ {formatDate(supplier.createdAt)}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill tone="green">{activeCount} tin đang mở</Pill>
              {isSelf ? (
                <Link href="/dashboard/supplier" className="rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10">
                  Quản lý hồ sơ
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className={`${pageContainer} grid gap-8 py-8 lg:grid-cols-[320px_1fr]`}>
        <aside className="space-y-4">
          <div className={`${cardClass} p-5`}>
            <h2 className="text-base font-semibold text-forest-950">Thông tin doanh nghiệp</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-charcoal/70">
              {company.description ?? "Doanh nghiệp chưa cập nhật phần giới thiệu."}
            </p>
            <dl className="mt-4 space-y-2 border-t border-sand-100 pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal/50">Tỉnh / thành phố</dt>
                <dd className="text-right font-medium text-charcoal/85">{company.province}</dd>
              </div>
              {company.district ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/50">Quận / huyện</dt>
                  <dd className="text-right font-medium text-charcoal/85">{company.district}</dd>
                </div>
              ) : null}
              {company.website ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/50">Website</dt>
                  <dd className="text-right">
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="font-medium text-forest-800 hover:underline"
                    >
                      {company.website.replace(/^https?:\/\//, "")}
                    </a>
                  </dd>
                </div>
              ) : null}
              {viewer && company.phone ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-charcoal/50">Điện thoại</dt>
                  <dd className="text-right">
                    <a href={`tel:${company.phone}`} className="font-medium text-forest-800 hover:underline">
                      {company.phone}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
            {!viewer ? (
              <p className="mt-3 rounded-lg bg-sand-50 p-3 text-xs leading-relaxed text-charcoal/55">
                Đăng nhập để xem thông tin liên hệ của doanh nghiệp.
              </p>
            ) : null}
          </div>

          <div className={`${cardClass} p-5 text-sm leading-relaxed text-charcoal/65`}>
            <p className="flex items-center gap-2 font-semibold text-forest-900">
              <ShieldCheck /> Về trạng thái xác minh
            </p>
            <p className="mt-2">
              “Đã xác minh” nghĩa là quản trị viên đã xem xét thông tin pháp lý do doanh nghiệp gửi. Trạng thái
              này không thay thế việc kiểm tra chất lượng vật liệu trong từng giao dịch.
            </p>
          </div>
        </aside>

        <section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-bold text-forest-950">Tin đăng đang mở</h2>
            <Link href="/marketplace" className={secondaryButton}>
              Tìm kiếm toàn sàn
            </Link>
          </div>

          {listings.length ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className={`${cardClass} mt-5 p-8 text-center text-sm text-charcoal/60`}>
              Doanh nghiệp hiện chưa có tin đăng nào đang mở.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
