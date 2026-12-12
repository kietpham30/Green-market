import { CheckCircle, Clock, ShieldCheck, XCircle } from "@/components/icons";
import { VERIFICATION_LABELS, type VerificationStatus } from "@/lib/constants";

const STYLES: Record<VerificationStatus, string> = {
  VERIFIED: "border-leaf-500/30 bg-leaf-100 text-forest-800",
  PENDING: "border-amber-300/60 bg-amber-50 text-amber-800",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
  UNVERIFIED: "border-sand-200 bg-sand-100 text-charcoal/65",
};

export function VerificationBadge({
  status,
  size = "sm",
}: {
  status: string;
  size?: "sm" | "md";
}) {
  const normalized = (status as VerificationStatus) in STYLES ? (status as VerificationStatus) : "UNVERIFIED";
  const Icon =
    normalized === "VERIFIED" ? CheckCircle : normalized === "PENDING" ? Clock : normalized === "REJECTED" ? XCircle : ShieldCheck;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${STYLES[normalized]} ${
        size === "md" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs"
      }`}
    >
      <Icon className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"} />
      {VERIFICATION_LABELS[normalized]}
    </span>
  );
}
