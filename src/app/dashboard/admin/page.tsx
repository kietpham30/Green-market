import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, Leaf, Package, Users } from "@/components/icons";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";
import { cardClass, primaryButton, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Quản trị hệ thống" };

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const query = await searchParams;
  await requireRole("ADMIN");

  const [
    pendingVerificationCount,
    openReportCount,
    activeListings,
    hiddenListings,
    userCount,
    pendingVerifications,
    openReports,
  ] = await Promise.all([
    db.company.count({ where: { verificationStatus: "PENDING" } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.listing.count({ where: { status: "ACTIVE", moderationStatus: "VISIBLE" } }),
    db.listing.count({ where: { moderationStatus: "HIDDEN" } }),
    db.user.count({ where: { isActive: true } }),
    db.company.findMany({
      where: { verificationStatus: "PENDING" },
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { submittedAt: "asc" },
      take: 5,
    }),
    db.report.findMany({
      where: { status: "OPEN" },
      include: {
        listing: { select: { id: true, title: true } },
        reporter: { select: { fullName: true } },
      },
      orderBy: { createdAt: "asc" },
      take: 5,
    }),
  ]);

  const stats = [
    {
      label: "Hồ sơ chờ xác minh",
      value: formatNumber(pendingVerificationCount),
      href: "/dashboard/admin/verifications",
    },
    { label: "Báo cáo đang mở", value: formatNumber(openReportCount), href: "/dashboard/admin/reports" },
    {
      label: "Tin đang hiển thị",
      value: formatNumber(activeListings),
      href: "/dashboard/admin/listings?moderation=VISIBLE",
    },
    {
      label: "Tin bị ẩn",
      value: formatNumber(hiddenListings),
      href: "/dashboard/admin/listings?moderation=HIDDEN",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-950">Quản trị hệ thống</h1>
          <p className="mt-1 text-sm text-charcoal/60">
            {formatNumber(userCount)} tài khoản đang hoạt động. Hàng đợi cần xử lý hiển thị bên dưới.
          </p>
        </div>
        <Link href="/marketplace" className={secondaryButton}>
          Xem thị trường
        </Link>
      </div>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className={`${cardClass} p-5 transition hover:border-forest-600/40`}>
            <p className="text-xs font-medium uppercase tracking-wide text-charcoal/45">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-forest-900">{stat.value}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-forest-800">
              Xử lý <ArrowRight className="h-3.5 w-3.5" />
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-forest-950">
              <Users className="h-4 w-4 text-forest-700" /> Xác minh doanh nghiệp
            </h2>
            <Link href="/dashboard/admin/verifications" className="text-sm font-semibold text-forest-800 hover:underline">
              Xem hàng đợi
            </Link>
          </div>

          {pendingVerifications.length ? (
            <ul className="mt-4 divide-y divide-sand-100">
              {pendingVerifications.map((company) => (
                <li key={company.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium text-charcoal/85">{company.name}</p>
                  <p className="mt-0.5 text-xs text-charcoal/55">
                    {company.user.fullName} · {company.province}
                    {company.submittedAt ? ` · gửi ${formatDate(company.submittedAt)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-charcoal/55">Không có hồ sơ nào đang chờ xác minh.</p>
          )}
        </section>

        <section className={`${cardClass} p-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-forest-950">
              <ClipboardList className="h-4 w-4 text-forest-700" /> Báo cáo tin đăng
            </h2>
            <Link href="/dashboard/admin/reports" className="text-sm font-semibold text-forest-800 hover:underline">
              Xem hàng đợi
            </Link>
          </div>

          {openReports.length ? (
            <ul className="mt-4 divide-y divide-sand-100">
              {openReports.map((report) => (
                <li key={report.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-charcoal/85">{report.listing.title}</p>
                    <Pill tone="amber">{report.reason}</Pill>
                  </div>
                  <p className="mt-0.5 text-xs text-charcoal/55">
                    Bởi {report.reporter.fullName} · {formatDate(report.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-charcoal/55">Không có báo cáo nào đang mở.</p>
          )}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-base font-semibold text-forest-950">Công cụ quản trị</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link href="/dashboard/admin/verifications" className={`${cardClass} flex items-center gap-3 p-4 hover:border-forest-600/40`}>
            <Users className="h-5 w-5 text-forest-700" />
            <span className="text-sm font-medium">Xác minh doanh nghiệp</span>
          </Link>
          <Link href="/dashboard/admin/listings" className={`${cardClass} flex items-center gap-3 p-4 hover:border-forest-600/40`}>
            <Package className="h-5 w-5 text-forest-700" />
            <span className="text-sm font-medium">Kiểm duyệt tin đăng</span>
          </Link>
          <Link href="/dashboard/admin/reports" className={`${cardClass} flex items-center gap-3 p-4 hover:border-forest-600/40`}>
            <ClipboardList className="h-5 w-5 text-forest-700" />
            <span className="text-sm font-medium">Xử lý báo cáo</span>
          </Link>
          <Link href="/dashboard/admin/categories" className={`${cardClass} flex items-center gap-3 p-4 hover:border-forest-600/40`}>
            <Leaf className="h-5 w-5 text-forest-700" />
            <span className="text-sm font-medium">Danh mục vật liệu</span>
          </Link>
        </div>
      </section>

      <div className="mt-6 rounded-xl border border-sand-200 bg-white p-5 text-sm text-charcoal/65">
        <p className="font-semibold text-forest-950">Nguyên tắc xác minh</p>
        <p className="mt-1 leading-relaxed">
          Chỉ đánh dấu “Đã xác minh” khi đã đối chiếu mã số thuế và giấy phép kinh doanh. Khi từ chối, luôn ghi rõ lý do
          để doanh nghiệp biết cần bổ sung gì.
        </p>
        <Link href="/dashboard/admin/verifications" className={`${primaryButton} mt-4`}>
          Mở hàng đợi xác minh
        </Link>
      </div>
    </div>
  );
}
