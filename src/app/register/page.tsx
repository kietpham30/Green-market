import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms/register-form";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth";
import { pageContainer } from "@/lib/ui";

export const metadata: Metadata = { title: "Tạo tài khoản doanh nghiệp" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className={`${pageContainer} py-10 sm:py-16`}>
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm lg:grid-cols-[1fr_1.1fr]">
        <div className="relative hidden min-h-[620px] lg:block">
          <Image
            src="/images/materials/material-rice-husk.jpg"
            alt="Trấu từ nhà máy xay xát"
            fill
            priority
            sizes="45vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/40 to-forest-950/10" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-leaf-500">Bắt đầu minh bạch</p>
            <p className="mt-3 text-2xl font-bold leading-snug">
              Một hồ sơ doanh nghiệp — hai vai trò cung và cầu.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-white/80">
              <li>• Đăng tin phụ phẩm với thông số kỹ thuật rõ ràng</li>
              <li>• Tìm nguồn vật liệu theo danh mục, vị trí và khối lượng</li>
              <li>• Gửi và quản lý yêu cầu báo giá tập trung</li>
              <li>• Xác minh doanh nghiệp để tăng độ tin cậy</li>
            </ul>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="lg:hidden">
            <Logo />
          </div>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-forest-950 lg:mt-0">
            Tạo tài khoản doanh nghiệp
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
            Miễn phí. Bạn có thể hoàn thiện hồ sơ doanh nghiệp ở bước tiếp theo.
          </p>

          <div className="mt-6">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
