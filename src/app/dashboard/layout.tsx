import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardNav, type DashboardNavItem } from "@/components/dashboard-nav";
import { VerificationBadge } from "@/components/verification-badge";
import { requireUser } from "@/lib/auth";
import { canBuy, canSell, ROLE_LABELS, type Role } from "@/lib/constants";
import { cardClass, pageContainer } from "@/lib/ui";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser("/dashboard");

  const home =
    user.role === "ADMIN" ? "/dashboard/admin" : user.role === "BUYER" ? "/dashboard/buyer" : "/dashboard/supplier";

  const items: DashboardNavItem[] = [{ href: home, label: "Tổng quan", exact: true }];

  if (canSell(user.role)) {
    items.push(
      { href: "/dashboard/supplier/listings", label: "Tin đăng của tôi" },
      { href: "/dashboard/supplier/listings/new", label: "Đăng tin mới", exact: true },
      { href: "/dashboard/supplier/quotes", label: "Báo giá nhận được" },
    );
  }

  if (canBuy(user.role)) {
    items.push({ href: "/dashboard/buyer", label: "Yêu cầu báo giá của tôi", exact: true });
  }

  if (user.role === "ADMIN") {
    items.push(
      { href: "/dashboard/admin/verifications", label: "Xác minh doanh nghiệp" },
      { href: "/dashboard/admin/listings", label: "Kiểm duyệt tin đăng" },
      { href: "/dashboard/admin/reports", label: "Báo cáo vi phạm" },
      { href: "/dashboard/admin/categories", label: "Danh mục vật liệu" },
    );
  }

  items.push({ href: "/dashboard/profile", label: "Hồ sơ doanh nghiệp" });

  return (
    <div className={`${pageContainer} py-8`}>
      <div className="grid gap-8 lg:grid-cols-[248px_1fr]">
        <aside className="hidden lg:block">
          <div className="lg:sticky lg:top-24">
            <div className={`${cardClass} p-4`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/45">
                {ROLE_LABELS[user.role as Role] ?? user.role}
              </p>
              <p className="mt-1.5 truncate text-sm font-semibold text-forest-950">
                {user.company?.name ?? user.fullName}
              </p>
              <div className="mt-2">
                {user.company ? (
                  <VerificationBadge status={user.company.verificationStatus} />
                ) : (
                  <Link href="/dashboard/profile" className="text-xs font-semibold text-forest-800 hover:underline">
                    Hoàn thiện hồ sơ doanh nghiệp →
                  </Link>
                )}
              </div>
            </div>

            <div className={`${cardClass} mt-4 p-2`}>
              <DashboardNav items={items} />
            </div>

            <p className="mt-4 px-1 text-xs leading-relaxed text-charcoal/45">
              Giao dịch B2B cần xác nhận kỹ thông tin vật liệu và pháp lý doanh nghiệp trước khi thanh toán.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 overflow-x-auto rounded-xl border border-sand-200 bg-white p-2 lg:hidden">
            <DashboardNav items={items} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
