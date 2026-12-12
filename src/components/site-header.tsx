import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { Logo } from "@/components/logo";
import { Pill } from "@/components/pill";
import { getCurrentUser } from "@/lib/auth";
import { canSell, ROLE_LABELS, type Role } from "@/lib/constants";
import { initials } from "@/lib/format";
import { ghostButton, pageContainer, primaryButton, secondaryButton } from "@/lib/ui";

const NAV_LINKS = [
  { href: "/marketplace", label: "Thị trường" },
  { href: "/#cach-hoat-dong", label: "Cách hoạt động" },
  { href: "/#vi-sao", label: "Vì sao RE:SOURCE" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-white/90 backdrop-blur">
      <div className={`${pageContainer} flex h-16 items-center justify-between gap-3`}>
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-charcoal/70 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-forest-800">
                {link.label}
              </Link>
            ))}
            {user && canSell(user.role) ? (
              <Link href="/dashboard/supplier/listings/new" className="transition hover:text-forest-800">
                Đăng tin
              </Link>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/dashboard" className={`${ghostButton} hidden sm:inline-flex`}>
                Bảng điều khiển
              </Link>
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-sand-200 bg-white py-1 pl-1 pr-3 transition hover:border-forest-600/40">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-forest-800 text-xs font-bold text-white">
                    {initials(user.fullName)}
                  </span>
                  <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.fullName}</span>
                </summary>
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-sand-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.fullName}</p>
                    <p className="truncate text-xs text-charcoal/55">{user.email}</p>
                    <div className="mt-2">
                      <Pill tone="green">{ROLE_LABELS[user.role as Role] ?? user.role}</Pill>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-sand-100" />
                  <Link href="/dashboard" className="block rounded-lg px-3 py-2 text-sm hover:bg-sand-50">
                    Bảng điều khiển
                  </Link>
                  <Link href="/dashboard/profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-sand-50">
                    Hồ sơ doanh nghiệp
                  </Link>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                    >
                      Đăng xuất
                    </button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" className={`${secondaryButton} hidden sm:inline-flex`}>
                Đăng nhập
              </Link>
              <Link href="/register" className={primaryButton}>
                Tạo tài khoản
              </Link>
            </>
          )}
        </div>
      </div>

      <nav
        className={`${pageContainer} flex gap-5 overflow-x-auto border-t border-sand-100 py-2 text-sm font-medium text-charcoal/70 lg:hidden`}
      >
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="whitespace-nowrap py-1 transition hover:text-forest-800">
            {link.label}
          </Link>
        ))}
        {user && canSell(user.role) ? (
          <Link href="/dashboard/supplier/listings/new" className="whitespace-nowrap py-1 transition hover:text-forest-800">
            Đăng tin
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
