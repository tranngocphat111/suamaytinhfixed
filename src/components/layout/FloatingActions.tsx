"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, Phone, MessageCircle } from "lucide-react";
import { FacebookIcon } from "@/components/ui/FacebookIcon";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";

export function FloatingActions({
  storeInfo = DEFAULT_STORE_INFO,
}: {
  storeInfo?: StoreInfo;
}) {
  const STORE_INFO = storeInfo;
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-4 bottom-5 z-40 flex flex-col gap-2 sm:right-6 sm:bottom-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
          className="flex h-11 w-11 items-center justify-center border border-card-border bg-card text-foreground transition-colors hover:border-foreground hover:bg-primary-solid hover:text-primary-solid-text"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <a
        href={STORE_INFO.facebookUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Facebook Sửa Laptop Fixed"
        title="Facebook Sửa Laptop Fixed"
        className="flex h-11 w-11 items-center justify-center border border-card-border bg-card text-foreground transition-colors hover:border-[#1877f2] hover:bg-[#1877f2] hover:text-white"
      >
        <FacebookIcon className="h-4 w-4" />
      </a>

      <a
        href={STORE_INFO.zaloUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Nhắn Zalo báo giá trong 5 phút"
        title="Nhắn Zalo báo giá 5 phút"
        className="group flex h-11 w-11 items-center justify-center border border-card-border bg-card text-foreground transition-colors hover:border-[#0068ff] hover:bg-[#0068ff] hover:text-white"
      >
        <MessageCircle className="h-4 w-4" />
      </a>

      <a
        href={`tel:${STORE_INFO.hotlineRaw}`}
        aria-label={`Gọi hotline ${STORE_INFO.hotlineDisplay}`}
        title={`Gọi ${STORE_INFO.hotlineDisplay}`}
        className="flex h-11 w-11 items-center justify-center bg-primary-solid text-primary-solid-text transition-opacity hover:opacity-85"
      >
        <Phone className="h-4 w-4" />
      </a>
    </div>
  );
}
