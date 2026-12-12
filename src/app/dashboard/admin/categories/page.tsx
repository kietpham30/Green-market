import type { Metadata } from "next";
import { renameCategoryAction } from "@/actions/admin";
import { AddTypeForm, CategoryCreateForm } from "@/components/forms/category-forms";
import { FlashBanner } from "@/components/flash-banner";
import { Pill } from "@/components/pill";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatNumber } from "@/lib/format";
import { cardClass, inputClass, secondaryButton } from "@/lib/ui";

export const metadata: Metadata = { title: "Danh mục vật liệu" };

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole("ADMIN");
  const query = await searchParams;

  const categories = await db.materialCategory.findMany({
    include: {
      types: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { listings: true } } },
      },
      _count: { select: { listings: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-forest-950">Danh mục vật liệu</h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-charcoal/60">
        Danh mục dùng chung cho toàn sàn. Có thể thêm danh mục và loại mới khi thị trường xuất hiện phụ phẩm khác. Không
        xóa danh mục đang có tin đăng để tránh mất dữ liệu.
      </p>

      <div className="mt-4">
        <FlashBanner code={query.ok ?? query.error} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className={`${cardClass} h-fit p-5`}>
          <h2 className="text-base font-semibold text-forest-950">Tạo danh mục mới</h2>
          <p className="mt-1 text-xs text-charcoal/50">
            Đường dẫn (slug) được tạo tự động từ tên danh mục, dùng cho bộ lọc thị trường.
          </p>
          <div className="mt-4">
            <CategoryCreateForm />
          </div>
        </section>

        <div className="space-y-4 xl:col-span-2">
          {categories.length === 0 ? (
            <div className={`${cardClass} p-8 text-sm text-charcoal/60`}>
              Chưa có danh mục nào. Tạo danh mục đầu tiên ở cột bên trái.
            </div>
          ) : (
            categories.map((category) => (
              <section key={category.id} className={`${cardClass} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <form action={renameCategoryAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="categoryId" value={category.id} />
                      <input
                        name="name"
                        defaultValue={category.name}
                        maxLength={80}
                        aria-label={`Tên danh mục ${category.name}`}
                        className={`${inputClass} w-56 py-1.5 text-sm font-semibold`}
                      />
                      <SubmitButton className={`${secondaryButton} px-3 py-1.5 text-xs`} pendingLabel="Đang lưu…">
                        Đổi tên
                      </SubmitButton>
                    </form>
                    <p className="mt-1 text-xs text-charcoal/45">/marketplace?category={category.slug}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Pill tone="gray">{formatNumber(category._count.listings)} tin đăng</Pill>
                    <Pill tone="forest">{formatNumber(category.types.length)} loại</Pill>
                  </div>
                </div>

                {category.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/65">{category.description}</p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {category.types.length ? (
                    category.types.map((type) => (
                      <span
                        key={type.id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs text-charcoal/70"
                      >
                        {type.name}
                        <span className="text-charcoal/40">({type._count.listings})</span>
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-charcoal/45">Chưa có loại vật liệu nào.</p>
                  )}
                </div>

                <AddTypeForm categoryId={category.id} />
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
