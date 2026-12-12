import Link from "next/link";
import { ArrowPath } from "@/components/icons";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const iconSize = size === "lg" ? "h-12 w-12" : "h-9 w-9";
  const arrowSize = size === "lg" ? "h-6 w-6" : "h-5 w-5";
  const textSize = size === "lg" ? "text-2xl" : "text-lg";

  return (
    <Link href="/" aria-label="RE:SOURCE — Trang chủ" className="group flex items-center gap-2.5">
      <span
        className={`grid shrink-0 place-items-center rounded-full bg-forest-900 text-leaf-500 transition group-hover:bg-forest-800 ${iconSize}`}
      >
        <ArrowPath className={arrowSize} />
      </span>
      <span className={`${textSize} font-extrabold tracking-tight text-forest-950`}>
        RE<span className="text-leaf-600">:</span>SOURCE
      </span>
    </Link>
  );
}
