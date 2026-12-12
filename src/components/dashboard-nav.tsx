"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type DashboardNavItem = { href: string; label: string; exact?: boolean };

export function DashboardNav({ items }: { items: DashboardNavItem[] }) {
  const pathname = usePathname();

  const isActive = (item: DashboardNavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <nav aria-label="Điều hướng bảng điều khiển" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive(item)
              ? "bg-forest-800 text-white"
              : "text-charcoal/70 hover:bg-forest-800/5 hover:text-forest-800"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
