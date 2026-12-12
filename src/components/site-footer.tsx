import Link from "next/link";
import { connection } from "next/server";
import { Logo } from "@/components/logo";
import { pageContainer } from "@/lib/ui";

const GROUPS = [
  {
    title: "Thị trường",
    links: [
      { href: "/marketplace", label: "Tìm vật liệu" },
      { href: "/register", label: "Tạo tài khoản" },
      { href: "/login", label: "Đăng nhập" },
    ],
  },
  {
    title: "Về nền tảng",
    links: [
      { href: "/#cach-hoat-dong", label: "Cách hoạt động" },
      { href: "/#vi-sao", label: "Vì sao RE:SOURCE" },
      { href: "/#xac-minh", label: "Xác minh doanh nghiệp" },
    ],
  },
];

export async function SiteFooter() {
  await connection();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-sand-200 bg-white">
      <div className={`${pageContainer} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-charcoal/65">
            Sàn giao dịch B2B kết nối nhà cung cấp phụ phẩm nông nghiệp với doanh nghiệp có nhu cầu
            nguyên liệu tại Việt Nam.
          </p>
          <p className="mt-3 text-sm font-semibold text-forest-800">“Phụ phẩm hôm nay. Tài nguyên ngày mai.”</p>
        </div>

        {GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="text-sm font-semibold text-forest-950">{group.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-charcoal/65">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-forest-800">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-sand-100">
        <div className={`${pageContainer} flex flex-col gap-3 py-6 text-xs leading-relaxed text-charcoal/50 sm:flex-row sm:items-center sm:justify-between`}>
          <p>© {year} RE:SOURCE. Nền tảng đang trong giai đoạn phát triển tại Việt Nam.</p>
          <p className="max-w-xl">
            RE:SOURCE là nền tảng kết nối cung – cầu. Nền tảng không trực tiếp mua bán, vận chuyển hay
            tái chế vật liệu; kết quả tái sử dụng phụ thuộc vào giao dịch thực tế giữa các bên.
          </p>
        </div>
      </div>
    </footer>
  );
}
