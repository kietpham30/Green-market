import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { PROVINCES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { getMarketplaceCategories, searchListings } from "@/lib/marketplace";
import {
  inputClass,
  labelClass,
  pageContainer,
  primaryButton,
  secondaryButton,
  selectClass,
} from "@/lib/ui";

export const metadata: Metadata = { title: "Thị trường phụ phẩm nông nghiệp" };

type RawParams = {
  q?: string | string[];
  category?: string | string[];
  province?: string | string[];
  minPrice?: string | string[];
  maxPrice?: string | string[];
  minQty?: string | string[];
  page?: string | string[];
};

function single(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default async function MarketplacePage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const raw = await searchParams;
  const params = {
    q: single(raw.q),
    category: single(raw.category),
    province: single(raw.province),
    minPrice: single(raw.minPrice),
    maxPrice: single(raw.maxPrice),
    minQty: single(raw.minQty),
    page: single(raw.page),
  };

  const [categories, result] = await Promise.all([getMarketplaceCategories(), searchListings(params)]);
  const hasFilters = Boolean(params.q || params.category || params.province || params.minPrice || params.maxPrice || params.minQty);

  return (
    <div>
      <section className="border-b border-sand-200 bg-white">
        <div className={`${pageContainer} py-8 sm:py-10`}>
          <nav className="text-xs text-charcoal/50">
            <Link href="/" className="hover:text-forest-800">
              Trang chủ
            </Link>{" "}
            / <span className="text-charcoal/70">Thị trường</span>
          </nav>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-forest-950">Thị trường phụ phẩm nông nghiệp</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal/60">
                Tìm nguồn vật liệu theo danh mục, tỉnh thành, khoảng giá quy đổi và khối lượng tối thiểu. Thông
                tin vật liệu do nhà cung cấp cung cấp; trạng thái xác minh hiển thị riêng.
              </p>
            </div>
            <p className="rounded-lg border border-sand-200 bg-sand-50 px-4 py-2 text-sm text-charcoal/70">
              <strong className="text-forest-900">{formatNumber(result.total)}</strong> tin đăng phù hợp
            </p>
          </div>
        </div>
      </section>

      <div className={`${pageContainer} grid gap-8 py-8 lg:grid-cols-[280px_1fr]`}>
        <aside>
          <form action="/marketplace" className="space-y-4 rounded-xl border border-sand-200 bg-white p-5 lg:sticky lg:top-24">
            <div>
              <label htmlFor="q" className={labelClass}>
                Từ khóa
              </label>
              <input
                id="q"
                name="q"
                defaultValue={params.q ?? ""}
                placeholder="Trấu, gáo dừa, vỏ cà phê…"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="category" className={labelClass}>
                Danh mục
              </label>
              <select id="category" name="category" defaultValue={params.category ?? ""} className={selectClass}>
                <option value="">Tất cả danh mục</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name} ({category.listingCount})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="province" className={labelClass}>
                Tỉnh / thành phố
              </label>
              <select id="province" name="province" defaultValue={params.province ?? ""} className={selectClass}>
                <option value="">Toàn quốc</option>
                {PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className={labelClass}>Giá quy đổi (đồng/kg)</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="minPrice"
                  type="number"
                  min="0"
                  defaultValue={params.minPrice ?? ""}
                  placeholder="Từ"
                  aria-label="Giá tối thiểu mỗi kg"
                  className={inputClass}
                />
                <input
                  name="maxPrice"
                  type="number"
                  min="0"
                  defaultValue={params.maxPrice ?? ""}
                  placeholder="Đến"
                  aria-label="Giá tối đa mỗi kg"
                  className={inputClass}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-charcoal/50">
                Quy đổi theo kg; áp dụng cho tin đăng tính theo kg hoặc tấn.
              </p>
            </div>

            <div>
              <label htmlFor="minQty" className={labelClass}>
                Khối lượng tối thiểu (tấn)
              </label>
              <input
                id="minQty"
                name="minQty"
                type="number"
                min="0"
                step="any"
                defaultValue={params.minQty ?? ""}
                placeholder="Ví dụ: 10"
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button type="submit" className={`${primaryButton} flex-1`}>
                <Search /> Lọc kết quả
              </button>
              {hasFilters ? (
                <Link href="/marketplace" className={secondaryButton}>
                  Xóa lọc
                </Link>
              ) : null}
            </div>
          </form>
        </aside>

        <section>
          {result.listings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sand-200 bg-white p-10 text-center">
              <p className="text-lg font-semibold text-forest-950">Không tìm thấy tin đăng phù hợp</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/60">
                Thử mở rộng khoảng giá, bỏ lọc khối lượng hoặc chọn toàn quốc. Bạn cũng có thể đăng nhu cầu
                bằng cách tạo tài khoản người mua để gửi yêu cầu báo giá.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link href="/marketplace" className={secondaryButton}>
                  Xóa bộ lọc
                </Link>
                <Link href="/register" className={primaryButton}>
                  Tạo tài khoản
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/marketplace"
                params={{
                  q: params.q,
                  category: params.category,
                  province: params.province,
                  minPrice: params.minPrice,
                  maxPrice: params.maxPrice,
                  minQty: params.minQty,
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
