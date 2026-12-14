import React from "react";
import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, buildOpenGraph } from "@/lib/seo";
import { getStoreInfo } from "@/lib/data";

export const dynamic = "force-dynamic";

const PAGE_TITLE = "Chính Sách Bảo Mật Thông Tin & Dữ Liệu";
const PAGE_DESC =
  "Cam kết bảo mật tuyệt đối thông tin đặt lịch và dữ liệu cá nhân trong ổ cứng khách hàng tại Sửa Máy Tính Fixed Tân Phú.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: "/chinh-sach-bao-mat" },
  openGraph: buildOpenGraph({
    title: `${PAGE_TITLE} | FIXED`,
    description: PAGE_DESC,
    path: "/chinh-sach-bao-mat",
  }),
};

export default async function PrivacyPolicyPage() {
  const storeInfo = await getStoreInfo();

  return (
    <div className="pt-24">
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Trang chủ", path: "/" },
          { name: "Chính sách bảo mật", path: "/chinh-sach-bao-mat" },
        ])}
      />
      <section className="border-b border-card-border bg-background engineering-grid py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Chính sách bảo mật" },
            ]}
          />
          <h1 className="font-display text-3xl leading-[1.18] font-extrabold tracking-tight text-foreground sm:text-4xl">
            Chính sách bảo mật thông tin &amp; dữ liệu
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {storeInfo.fullName} cam kết tôn trọng và bảo vệ tuyệt đối thông tin
            liên hệ cũng như dữ liệu riêng tư lưu trên thiết bị của khách hàng.
          </p>
        </div>
      </section>

      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8 text-sm leading-relaxed text-foreground/85">
          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
              <Lock className="h-5 w-5" />
              1. Thông tin chúng tôi thu thập khi đặt lịch
            </h2>
            <p className="text-muted">
              Khi bạn gửi yêu cầu đặt lịch sửa chữa qua website{" "}
              <strong className="text-foreground">suamaytinhfixed.com</strong>,
              hệ thống chỉ ghi nhận các thông tin cần thiết gồm: Họ tên, Số điện
              thoại/Zalo, Email nhận phiếu hẹn, Khu vực, Loại thiết bị và Mô tả
              tình trạng máy.
            </p>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              2. Mục đích sử dụng thông tin
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Liên hệ xác nhận lịch hẹn, tư vấn giải pháp kỹ thuật và báo giá
                trước khi sửa chữa.
              </li>
              <li>
                Gửi Email xác nhận mã phiếu hẹn tự động và lưu hồ sơ tra cứu bảo
                hành khi khách cần hỗ trợ về sau.
              </li>
              <li>
                Tuyệt đối <strong className="text-foreground">không bán, chia sẻ hay trao đổi</strong>{" "}
                thông tin khách hàng cho bất kỳ bên thứ ba nào.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-foreground">
              3. Bảo mật dữ liệu trên máy tính khách hàng
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-muted">
              <li>
                Kỹ thuật viên không truy cập, sao chép hay xem các thư mục tài
                liệu, hình ảnh cá nhân trên thiết bị nếu không được sự đồng ý của
                khách hàng.
              </li>
              <li>
                Với các ca cần để máy lại xử lý phần cứng không liên quan đến ổ
                cứng, khách hàng hoàn toàn có thể yêu cầu tháo giữ lại ổ cứng cá
                nhân hoặc ký tên niêm phong linh kiện.
              </li>
            </ul>
          </div>

          <div className="border border-card-border bg-card p-6 space-y-2">
            <h2 className="font-display text-xl font-bold text-foreground">
              4. Quyền yêu cầu chỉnh sửa hoặc xóa thông tin
            </h2>
            <p className="text-muted">
              Bạn có thể yêu cầu kiểm tra, cập nhật hoặc xóa thông tin đặt lịch
              của mình bất kỳ lúc nào qua Hotline{" "}
              <a
                href={`tel:${storeInfo.hotlineRaw}`}
                className="font-semibold text-foreground underline"
              >
                {storeInfo.hotlineDisplay}
              </a>{" "}
              hoặc Email{" "}
              <a
                href={`mailto:${storeInfo.email}`}
                className="font-semibold text-foreground underline"
              >
                {storeInfo.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
