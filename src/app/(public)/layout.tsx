import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { ScrollProgressBar } from "@/components/ui/Motion";
import { ScrollToTopOnRoute } from "@/components/layout/ScrollToTopOnRoute";
import { getStoreInfo } from "@/lib/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeInfo = await getStoreInfo();

  return (
    <>
      <ScrollToTopOnRoute />
      <ScrollProgressBar />
      <Navbar storeInfo={storeInfo} />
      <main className="flex-1">{children}</main>
      <Footer storeInfo={storeInfo} />
      <FloatingActions storeInfo={storeInfo} />
    </>
  );
}
