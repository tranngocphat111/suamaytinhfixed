import type { Metadata } from "next";
import {
  Inter,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SITE_URL } from "@/lib/seo";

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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FIXED — Sửa Chữa & Nâng Cấp Laptop Tân Phú, TP.HCM",
    template: "%s | FIXED — Sửa Máy Tính & Laptop",
  },
  description:
    "Trung tâm sửa chữa, nâng cấp laptop & PC tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM. Kiểm tra miễn phí, báo giá minh bạch, sửa lấy liền, bảo hành uy tín.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
        url: "/images/og-fixed.png?v=2",
        width: 1200,
        height: 630,
        alt: "FIXED — Repair and care your laptop!",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FIXED — Sửa Laptop Nhanh, Chuẩn & Minh Bạch",
    description:
      "Kiểm tra miễn phí 100%, báo giá rõ ràng trước khi sửa tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM.",
    images: ["/images/og-fixed.png?v=2"],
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
