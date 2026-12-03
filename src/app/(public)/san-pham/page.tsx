import React from "react";
import type { Metadata } from "next";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";
import { getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Laptop Tuyển Chọn & Linh Kiện Nâng Cấp",
  description:
    "Kho laptop doanh nhân, sinh viên, gaming, đồ họa test kỹ 25 bước và linh kiện RAM, SSD chính hãng bảo hành dài tại Sửa máy tính Fixed Tân Phú.",
};

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <div className="pt-24">
      <section className="border-b border-card-border bg-background engineering-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
            FIXED HARDWARE STORE · TÂN PHÚ, TP.HCM
          </span>
          <h1 className="mt-2 font-display text-3xl leading-[1.18] font-extrabold tracking-[-0.025em] text-foreground text-balance sm:text-5xl">
            Laptop &amp; linh kiện nâng cấp
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Mỗi chiếc laptop tại Fixed đều được kỹ thuật viên kiểm tra 25 bước
            phần cứng, vệ sinh chuẩn nhiệt độ trước khi bày bán. Bảo hành 12
            tháng trực tiếp tại 243 Tân Sơn Nhì.
          </p>
        </div>
      </section>

      <section className="bg-background py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ProductsCatalogClient products={products} />
        </div>
      </section>
    </div>
  );
}
