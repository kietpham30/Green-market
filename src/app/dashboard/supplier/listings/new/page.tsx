import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FlashBanner } from "@/components/flash-banner";
import { ListingForm } from "@/components/forms/listing-form";
import { requireRole } from "@/lib/auth";
import { getCategoriesWithTypes } from "@/lib/marketplace";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Đăng tin vật liệu" };

export default async function NewListingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireRole("SUPPLIER", "BOTH");
  const query = await searchParams;

  if (!user.company) redirect("/dashboard/profile?error=profileRequired");
  const categories = await getCategoriesWithTypes();

  return (
    <div>
      <nav className="text-xs text-charcoal/50">
        <Link href="/dashboard/supplier/listings" className="hover:text-forest-800">
          Tin đăng của tôi
        </Link>{" "}
        / <span className="text-charcoal/70">Đăng tin mới</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-forest-950">Đăng tin vật liệu</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Thông tin càng cụ thể — khối lượng, độ ẩm, tạp chất, đóng gói, vị trí — người mua càng dễ quyết định
        gửi yêu cầu báo giá.
      </p>

      <div className="mt-4">
        <FlashBanner code={query.error} />
      </div>

      {categories.length === 0 ? (
        <div className={`${cardClass} mt-6 p-8 text-sm text-charcoal/60`}>
          Chưa có danh mục vật liệu khả dụng. Vui lòng liên hệ quản trị viên.
        </div>
      ) : (
        <div className="mt-6">
          <ListingForm
            mode="create"
            categories={categories.map((category) => ({
              id: category.id,
              name: category.name,
              types: category.types.map((type) => ({ id: type.id, name: type.name })),
            }))}
            defaults={{
              title: "",
              categoryId: categories[0]?.id ?? "",
              typeId: "",
              description: "",
              quantity: "",
              unit: "kg",
              price: "",
              priceNegotiable: true,
              minOrderQuantity: "",
              moisture: "",
              packaging: "",
              supplyFrequency: "",
              applications: "",
              availability: "AVAILABLE",
              province: user.company.province,
              district: user.company.district ?? "",
              deliveryNote: "",
              attributes: [],
              imageCount: 0,
            }}
          />
        </div>
      )}
    </div>
  );
}
