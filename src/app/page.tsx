import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle, Leaf, MapPin, Package, Search, ShieldCheck } from "@/components/icons";
import { ListingCard } from "@/components/listing-card";
import { VerificationBadge } from "@/components/verification-badge";
import { getCurrentUser } from "@/lib/auth";
import { categoryImage } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { getHomeStats, getLatestListings, getMarketplaceCategories } from "@/lib/marketplace";
import { cardClass, pageContainer, primaryButton, secondaryButton, sectionTitle } from "@/lib/ui";

const SUPPLIER_STEPS = [
  { title: "Tạo hồ sơ doanh nghiệp", text: "Thông tin đơn vị, địa chỉ và nguồn phụ phẩm. Gửi xác minh để tăng độ tin cậy." },
  { title: "Đăng tin vật liệu", text: "Khối lượng, đơn vị, giá, độ ẩm, đóng gói và thông số bảo đảm mua bán minh bạch." },
  { title: "Nhận yêu cầu báo giá", text: "Phản hồi trực tiếp người mua, chủ động sắp xếp giao nhận." },
];

const BUYER_STEPS = [
  { title: "Tìm theo nhu cầu", text: "Lọc theo danh mục, tỉnh thành, khoảng giá quy đổi và khối lượng tối thiểu." },
  { title: "Đánh giá vật liệu", text: "Xem thông số kỹ thuật, ảnh thực tế và trạng thái xác minh của nhà cung cấp." },
  { title: "Gửi yêu cầu báo giá", text: "Trao đổi khối lượng, giá và thời gian giao hàng trong một luồng quản lý tập trung." },
];

export default async function HomePage() {
  const [user, stats, categories, latest] = await Promise.all([
    getCurrentUser(),
    getHomeStats(),
    getMarketplaceCategories(),
    getLatestListings(8),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-[0.55]" />
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-leaf-600/20 blur-3xl" />
        <div className={`${pageContainer} relative grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20`}>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-leaf-500">
              <Leaf /> Kinh tế tuần hoàn · Việt Nam
            </p>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              Phụ phẩm hôm nay.
              <br />
              Tài nguyên ngày mai.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70">
              RE:SOURCE là sàn giao dịch B2B kết nối nhà cung cấp trấu, rơm, gáo dừa, lõi ngô, vỏ cà phê và
              các phụ phẩm nông nghiệp khác với doanh nghiệp cần nguồn nguyên liệu.
            </p>

            <form action="/marketplace" className="mt-7 flex max-w-xl items-center gap-2 rounded-xl bg-white p-1.5 shadow-lg">
              <span className="pl-3 text-charcoal/40">
                <Search className="h-5 w-5" />
              </span>
              <input
                name="q"
                placeholder="Bạn cần vật liệu gì? Ví dụ: trấu, gáo dừa…"
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-charcoal outline-none placeholder:text-charcoal/40"
                aria-label="Tìm vật liệu"
              />
              <button type="submit" className={`${primaryButton} h-11 shrink-0 px-5`}>
                Tìm vật liệu
              </button>
            </form>

            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              {[
                { label: "Tin đăng đang mở", value: formatNumber(stats.listingCount) },
                { label: "Doanh nghiệp xác minh", value: formatNumber(stats.verifiedCompanies) },
                { label: "Nhóm vật liệu", value: formatNumber(stats.categoryCount) },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                  <dt className="text-[11px] leading-tight text-white/55">{item.label}</dt>
                  <dd className="mt-1 text-xl font-bold text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-white/40">Số liệu hiển thị trực tiếp từ dữ liệu hiện có trên sàn.</p>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              <Image
                src="/images/materials/hero-resource.jpg"
                alt="Khu lưu trữ phụ phẩm nông nghiệp: trấu, gáo dừa, lõi ngô và rơm cuộn"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-xl border border-white/10 bg-forest-900/95 p-4 shadow-xl backdrop-blur sm:left-8 sm:right-auto sm:max-w-sm">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-leaf-500">
                <ShieldCheck /> Thông tin có kiểm chứng
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Trạng thái xác minh doanh nghiệp, thông số vật liệu và người đăng tin được hiển thị công khai.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="danh-muc" className={`${pageContainer} py-14 sm:py-16`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-600">Danh mục vật liệu</p>
            <h2 className={`${sectionTitle} mt-2`}>Từ phụ phẩm đến nguồn nguyên liệu</h2>
          </div>
          <Link href="/marketplace" className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:underline">
            Xem toàn bộ thị trường <ArrowRight />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/marketplace?category=${category.slug}`}
              className="group relative h-44 overflow-hidden rounded-xl border border-sand-200"
            >
              <Image
                src={categoryImage(category.slug)}
                alt={category.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                <div>
                  <h3 className="text-lg font-semibold">{category.name}</h3>
                  <p className="mt-0.5 text-xs text-white/70">{category.description ?? "Phụ phẩm nông nghiệp"}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">
                  {category.listingCount} tin
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="vi-sao" className="border-y border-sand-200 bg-white py-14 sm:py-16">
        <div className={`${pageContainer} grid gap-8 lg:grid-cols-[0.9fr_1.1fr]`}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-600">Vì sao RE:SOURCE</p>
            <h2 className={`${sectionTitle} mt-2`}>Một nền tảng, ba nhóm lợi ích</h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/65">
              Chúng tôi tập trung vào bài toán kết nối: giúp nguồn phụ phẩm đang phân tán trở nên dễ tìm, dễ
              đánh giá và dễ giao dịch hơn cho cả hai phía.
            </p>
            <div className="mt-6 rounded-xl border border-sand-200 bg-sand-50 p-4 text-sm leading-relaxed text-charcoal/70">
              <p className="flex items-center gap-2 font-semibold text-forest-900">
                <Leaf /> Nguyên tắc dữ liệu
              </p>
              <p className="mt-2">
                RE:SOURCE không tự tạo ra số liệu giao dịch hay đánh giá. Mọi trạng thái xác minh, tin đăng và
                yêu cầu báo giá đều đến từ hoạt động thực tế trên nền tảng.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: <Package />,
                title: "Nhà cung cấp",
                points: ["Kênh bán mới cho phụ phẩm", "Chủ động nguồn cung, giá và số lượng", "Nhận yêu cầu báo giá tập trung"],
              },
              {
                icon: <Search />,
                title: "Người mua",
                points: ["Tìm vật liệu theo vùng và khối lượng", "So sánh thông số, đóng gói, độ ẩm", "Liên hệ trực tiếp nhà cung cấp"],
              },
              {
                icon: <Leaf />,
                title: "Vòng tuần hoàn",
                points: ["Tăng khả năng tái sử dụng vật liệu", "Kết nối công nghiệp – nông nghiệp", "Dữ liệu nguồn cung theo địa phương"],
              },
            ].map((group) => (
              <div key={group.title} className="rounded-xl border border-sand-200 bg-sand-50 p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-forest-800 text-leaf-500">
                  {group.icon}
                </span>
                <h3 className="mt-3 text-base font-semibold text-forest-950">{group.title}</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/65">
                  {group.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-leaf-600" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cach-hoat-dong" className={`${pageContainer} py-14 sm:py-16`}>
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-600">Cách hoạt động</p>
          <h2 className={`${sectionTitle} mt-2`}>Giao dịch theo quy trình rõ ràng</h2>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-sand-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">Dành cho nhà cung cấp</p>
            <h3 className="mt-1 text-xl font-bold text-forest-950">Đưa phụ phẩm ra thị trường</h3>
            <ol className="mt-5 space-y-4">
              {SUPPLIER_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-leaf-100 text-sm font-bold text-forest-800">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{step.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-charcoal/60">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href={user ? "/dashboard/profile" : "/register"} className={`${secondaryButton} mt-6`}>
              Bắt đầu với tư cách nhà cung cấp <ArrowRight />
            </Link>
          </div>

          <div className="rounded-xl border border-sand-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">Dành cho người mua</p>
            <h3 className="mt-1 text-xl font-bold text-forest-950">Tìm đúng vật liệu, đúng vùng</h3>
            <ol className="mt-5 space-y-4">
              {BUYER_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-leaf-100 text-sm font-bold text-forest-800">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{step.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-charcoal/60">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/marketplace" className={`${secondaryButton} mt-6`}>
              Khám phá thị trường <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-sand-200 bg-white py-14 sm:py-16">
        <div className={pageContainer}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-600">Tin đăng mới nhất</p>
              <h2 className={`${sectionTitle} mt-2`}>Nguồn cung đang mở trên sàn</h2>
            </div>
            <Link href="/marketplace" className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800 hover:underline">
              Xem tất cả tin đăng <ArrowRight />
            </Link>
          </div>

          {latest.length ? (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latest.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className={`${cardClass} mt-7 p-8 text-center text-sm text-charcoal/60`}>
              Chưa có tin đăng nào. Hãy là đơn vị đầu tiên đưa vật liệu lên sàn.
            </div>
          )}
        </div>
      </section>

      <section id="xac-minh" className={`${pageContainer} py-14 sm:py-16`}>
        <div className="grid gap-8 rounded-2xl border border-sand-200 bg-white p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-600">Niềm tin trong giao dịch B2B</p>
            <h2 className={`${sectionTitle} mt-2`}>Xác minh rõ ràng, không tự gắn nhãn</h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/65">
              Doanh nghiệp đăng ký không mặc nhiên được coi là đã xác minh. Hồ sơ xác minh được quản trị viên
              xem xét dựa trên thông tin pháp lý và sẽ hiển thị đúng trạng thái hiện tại.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-charcoal/70">
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                Trạng thái xác minh hiển thị cạnh tên doanh nghiệp và trên từng tin đăng.
              </li>
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                Địa chỉ tỉnh/thành và khu vực phân bố nguồn cung được công khai.
              </li>
              <li className="flex gap-2">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                Thông số vật liệu do nhà cung cấp khai báo, tách biệt với thông tin xác minh.
              </li>
            </ul>
            <Link href="/register" className={`${primaryButton} mt-6`}>
              Hoàn thiện hồ sơ doanh nghiệp
            </Link>
          </div>

          <div className="rounded-xl border border-sand-200 bg-sand-50 p-5">
            <p className="text-sm font-semibold text-forest-950">Các trạng thái trên RE:SOURCE</p>
            <div className="mt-4 space-y-3">
              {[
                { status: "UNVERIFIED", text: "Đã đăng ký hồ sơ doanh nghiệp, chưa gửi hồ sơ xác minh." },
                { status: "PENDING", text: "Đã gửi hồ sơ, đang chờ quản trị viên xem xét." },
                { status: "VERIFIED", text: "Thông tin pháp lý đã được quản trị viên xử lý và chấp thuận." },
                { status: "REJECTED", text: "Hồ sơ bị từ chối — doanh nghiệp có thể bổ sung và gửi lại." },
              ].map((item) => (
                <div key={item.status} className="rounded-lg border border-sand-200 bg-white p-3">
                  <VerificationBadge status={item.status} />
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`${pageContainer} pb-4`}>
        <div className="relative overflow-hidden rounded-2xl bg-forest-900 p-8 text-white sm:p-12">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Bắt đầu kết nối nguồn phụ phẩm của bạn</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
                Tạo hồ sơ doanh nghiệp, đăng tin vật liệu hoặc tìm nguồn nguyên liệu phù hợp — miễn phí trong
                giai đoạn xây dựng sàn.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={user ? "/dashboard" : "/register"} className={`${primaryButton} bg-leaf-600 hover:bg-leaf-500`}>
                {user ? "Vào bảng điều khiển" : "Tạo tài khoản"}
              </Link>
              <Link href="/marketplace" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10">
                Khám phá thị trường <ArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
