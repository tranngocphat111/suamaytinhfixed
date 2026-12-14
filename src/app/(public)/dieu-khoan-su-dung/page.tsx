import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph } from "@/lib/seo";
import { getStoreInfo } from "@/lib/data";

export const dynamic = "force-dynamic";

const PAGE_TITLE = "Điều Khoản Sử Dụng Dịch Vụ";
const PAGE_DESC =
  "Quy trình tiếp nhận, kiểm tra, báo giá minh bạch và quyền lợi khách hàng khi sử dụng dịch vụ tại Sửa Máy Tính Fixed Tân Phú.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: "/dieu-khoan-su-dung" },
  openGraph: buildOpenGraph({
    title: `${PAGE_TITLE} | FIXED`,
    description: PAGE_DESC,
    path: "/dieu-khoan-su-dung",
  }),
};

export default async function TermsPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Điều khoản sử dụng", path: "/dieu-khoan-su-dung" },
        ])}
      />
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Điều khoản sử dụng" },
            ]}
          />
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-tight text-foreground sm:text-4xl">
            Điều khoản sử dụng dịch vụ
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Quy định chung áp dụng khi khách hàng tra cứu thông tin, đặt lịch và
            sử dụng dịch vụ sửa chữa, nâng cấp tại {storeInfo.fullName}.
          </p>
        </div>
      </section>

      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8 text-sm leading-relaxed text-foreground/85">
          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <FileText className="h-5 w-5" />
              1. Kiểm tra chẩn đoán &amp; Báo giá trước khi sửa
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Mức giá hiển thị trên website là giá tham khảo theo các cấu hình
                và dòng máy phổ biến; giá cuối cùng được kỹ thuật viên báo rõ
                ràng sau khi kiểm tra thực tế tình trạng thiết bị.
              </li>
              <li>
                Fixed chỉ tiến hành sửa chữa, thay thế linh kiện sau khi nhận
                được sự xác nhận đồng ý của khách hàng. Không đồng ý sửa không
                phát sinh chi phí kiểm tra cơ bản.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              2. Biên nhận thiết bị &amp; Thời gian lưu giữ máy
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Mọi thiết bị để lại kiểm tra chuyên sâu đều được lập phiếu biên
                nhận ghi rõ mã máy, cấu hình, tình trạng ban đầu và chữ ký xác
                nhận của khách hàng.
              </li>
              <li>
                Khách hàng vui lòng sao lưu trước dữ liệu quan trọng nếu máy còn
                khởi động được trước khi gửi sửa chữa phần cứng hoặc cài lại hệ
                điều hành.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              3. Liên kết chính sách liên quan
            </h2>
            <p className="text-muted">
              Quý khách vui lòng xem thêm{" "}
              <Link
                href="/chinh-sach-bao-hanh"
                className="font-semibold text-foreground underline"
              >
                Chính sách bảo hành
              </Link>{" "}
              và{" "}
              <Link
                href="/chinh-sach-bao-mat"
                className="font-semibold text-foreground underline"
              >
                Chính sách bảo mật thông tin
              </Link>{" "}
              để nắm rõ đầy đủ quyền lợi khi sử dụng dịch vụ tại{" "}
              {storeInfo.address}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
