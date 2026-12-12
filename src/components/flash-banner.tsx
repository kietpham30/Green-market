import { FLASH_MESSAGES } from "@/lib/flash";

export function FlashBanner({ code }: { code?: string }) {
  if (!code) return null;
  const message = FLASH_MESSAGES[code];
  if (!message) return null;

  const styles =
    message.tone === "success"
      ? "border-leaf-500/30 bg-leaf-100 text-forest-800"
      : "border-red-200 bg-red-50 text-red-800";

  return (
    <div role="status" className={`mb-5 rounded-lg border px-4 py-3 text-sm font-medium ${styles}`}>
      {message.text}
    </div>
  );
}
