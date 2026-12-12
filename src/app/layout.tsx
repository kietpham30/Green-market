import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Header reads the session cookie, so no route has a meaningful static shell.
// Opt out of the static-shell validation app-wide (see Next docs: instant).
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "RE:SOURCE — Sàn giao dịch phụ phẩm nông nghiệp B2B",
    template: "%s | RE:SOURCE",
  },
  description:
    "RE:SOURCE kết nối nhà cung cấp phụ phẩm nông nghiệp — trấu, rơm, gáo dừa, lõi ngô, vỏ cà phê, xơ mướp — với doanh nghiệp cần nguyên liệu tại Việt Nam.",
  keywords: [
    "phụ phẩm nông nghiệp",
    "kinh tế tuần hoàn",
    "sàn giao dịch B2B",
    "trấu",
    "gáo dừa",
    "lõi ngô",
    "vỏ cà phê",
    "xơ mướp",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-sand-50 text-charcoal">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
