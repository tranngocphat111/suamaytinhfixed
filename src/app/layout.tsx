import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";

const inter = Inter({
  variable: "--font-sans-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display-heading",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://suamaytinhfixed.com");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FIXED — Sửa Chữa & Nâng Cấp Laptop Tân Phú, TP.HCM",
    template: "%s | FIXED — Sửa Máy Tính & Laptop",
  },
  description:
    "Trung tâm sửa chữa, nâng cấp laptop & PC chuyên sâu tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM. Sửa lấy liền, ngồi xem trực tiếp, báo giá trước minh bạch, bảo hành uy tín.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: "FIXED — Sửa Máy Tính & Laptop",
    title: "FIXED — Sửa Laptop Nhanh, Chuẩn & Minh Bạch",
    description:
      "Kiểm tra miễn phí 100%, báo giá rõ ràng trước khi sửa, ngồi xem lấy liền trong ngày tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM.",
    images: [
      {
        url: "/images/hero-laptop.jpg",
        width: 1200,
        height: 675,
        alt: "FIXED — Sửa Chữa & Nâng Cấp Laptop Chuyên Sâu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FIXED — Sửa Laptop Nhanh, Chuẩn & Minh Bạch",
    description:
      "Kiểm tra miễn phí 100%, báo giá rõ ràng trước khi sửa tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM.",
    images: ["/images/hero-laptop.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground text-[15px] leading-relaxed selection:bg-foreground selection:text-background"
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
