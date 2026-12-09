import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { ScrollProgressBar } from "@/components/ui/Motion";
import { ScrollToTopOnRoute } from "@/components/layout/ScrollToTopOnRoute";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildLocalBusinessSchema, buildWebSiteSchema } from "@/lib/seo";
import { getStoreInfo } from "@/lib/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeInfo = await getStoreInfo();

  return (
    <>
      <JsonLd
        data={[
          buildLocalBusinessSchema(storeInfo),
          buildWebSiteSchema(storeInfo),
        ]}
      />
      <ScrollToTopOnRoute />
      <ScrollProgressBar />
      <Navbar storeInfo={storeInfo} />
      <main className="flex-1">{children}</main>
      <Footer storeInfo={storeInfo} />
      <FloatingActions storeInfo={storeInfo} />
    </>
  );
}
