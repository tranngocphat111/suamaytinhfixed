"use client";

import React, { useState } from "react";
import { TechVisual, type VisualType } from "@/components/brand/TechVisual";

interface ProductGalleryClientProps {
  visuals: VisualType[];
  images?: string[];
  sku: string;
  label: string;
  productName?: string;
}

export function ProductGalleryClient({
  visuals,
  images,
  sku,
  label,
  productName,
}: ProductGalleryClientProps) {
  const [selected, setSelected] = useState(0);
  const useCustomImages = Array.isArray(images) && images.length > 0;
  const count = useCustomImages ? images.length : visuals.length;
  const safeSelected = Math.min(selected, Math.max(0, count - 1));
  const baseAlt = productName || label || sku;

  return (
    <div className="space-y-3">
      <div className="border border-card-border bg-card p-3">
        <TechVisual
          type={visuals[safeSelected] ?? visuals[0]}
          imageUrl={useCustomImages ? images[safeSelected] : undefined}
          code={sku}
          label={label}
          alt={`${baseAlt} — Ảnh ${safeSelected + 1}`}
          aspect="4/3"
          priority
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: count }).map((_, idx) => (
          <button
            key={
              useCustomImages
                ? `${images[idx]}-${idx}`
                : `${visuals[idx]}-${idx}`
            }
            type="button"
            aria-label={`Xem ảnh ${idx + 1} của ${baseAlt}`}
            onClick={() => setSelected(idx)}
            className={`block border p-1.5 text-left transition-colors ${
              safeSelected === idx
                ? "border-foreground bg-card"
                : "border-card-border bg-card/60 opacity-70 hover:opacity-100"
            }`}
          >
            <TechVisual
              type={visuals[idx] ?? visuals[0]}
              imageUrl={useCustomImages ? images[idx] : undefined}
              code={`0${idx + 1}`}
              alt={`${baseAlt} — Góc chụp ${idx + 1}`}
              aspect="4/3"
              inline
              className="pointer-events-none"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
