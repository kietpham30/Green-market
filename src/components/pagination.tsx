import Link from "next/link";
import { ChevronLeft, ChevronRight } from "@/components/icons";

type Params = Record<string, string | undefined>;

function pageWindow(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  params,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params: Params;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value && key !== "page") search.set(key, value);
    });
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const baseLink =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";
  const inactive = "border-sand-200 bg-white text-charcoal/70 hover:border-forest-600/40 hover:text-forest-800";
  const active = "border-forest-800 bg-forest-800 text-white";
  const disabled = "border-sand-100 bg-sand-50 text-charcoal/30 pointer-events-none";

  return (
    <nav aria-label="Phân trang" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <Link href={href(page - 1)} aria-label="Trang trước" className={`${baseLink} ${page <= 1 ? disabled : inactive}`}>
        <ChevronLeft />
      </Link>
      {pageWindow(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-sm text-charcoal/40">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${baseLink} ${item === page ? active : inactive}`}
          >
            {item}
          </Link>
        ),
      )}
      <Link
        href={href(page + 1)}
        aria-label="Trang sau"
        className={`${baseLink} ${page >= totalPages ? disabled : inactive}`}
      >
        <ChevronRight />
      </Link>
    </nav>
  );
}
