import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth";
import { pageContainer, primaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Đăng nhập" };

const DEMO_ACCOUNTS = [
  { role: "Nhà cung cấp", email: "supplier@resource.vn" },
  { role: "Cung cấp & thu mua", email: "both@resource.vn" },
  { role: "Người mua", email: "buyer@resource.vn" },
  { role: "Quản trị viên", email: "admin@resource.vn" },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <div className={`${pageContainer} py-10 sm:py-16`}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm lg:grid-cols-2">
        <div className="order-2 p-6 sm:p-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-forest-950 lg:mt-0">Đăng nhập RE:SOURCE</h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
            Truy cập bảng điều khiển để quản lý tin đăng, yêu cầu báo giá và hồ sơ doanh nghiệp.
          </p>

          <div className="mt-6">
            <LoginForm next={next} />
          </div>

          <div className="mt-8 rounded-xl border border-dashed border-sand-200 bg-sand-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/50">
              Tài khoản demo (dữ liệu mẫu)
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-charcoal/70">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.email} className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>{account.role}</span>
                  <span className="font-mono text-xs">
                    {account.email} · Demo@1234
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-relaxed text-charcoal/50">
              Đây là tài khoản mẫu phục vụ kiểm thử, không phải doanh nghiệp thật.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-charcoal/60">
            Chưa có tài khoản?{" "}
            <Link href="/register" className={`${primaryButton} mt-3 w-full`}>
              Tạo tài khoản doanh nghiệp
            </Link>
          </p>
        </div>

        <div className="relative order-1 hidden min-h-[560px] lg:block">
          <Image
            src="/images/materials/hero-resource.jpg"
            alt="Kho phụ phẩm nông nghiệp với trấu, gáo dừa và rơm cuộn"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-leaf-500">
              Sàn giao dịch B2B
            </p>
            <p className="mt-3 text-2xl font-bold leading-snug">
              Nguồn nguyên liệu phụ phẩm minh bạch, có thông tin và có địa chỉ.
            </p>
            <p className="mt-2 text-sm text-white/75">
              Kết nối trực tiếp nhà cung cấp và doanh nghiệp thu mua trên toàn quốc.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
