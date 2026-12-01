"use client";

import React, { useState } from "react";
import { TechVisual, type VisualType } from "@/components/brand/TechVisual";

interface ProductGalleryClientProps {
  visuals: VisualType[];
  sku: string;
  label: string;
}

export function ProductGalleryClient({
  visuals,
  sku,
  label,
}: ProductGalleryClientProps) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-3">
      <div className="border border-card-border bg-card p-3">
        <TechVisual
          type={visuals[selected] ?? visuals[0]}
          code={sku}
          label={label}
          aspect="4/3"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {visuals.map((v, idx) => (
          <button
            key={`${v}-${idx}`}
            type="button"
            onClick={() => setSelected(idx)}
            className={`border p-1.5 text-left transition-colors ${
              selected === idx
                ? "border-foreground bg-card"
                : "border-card-border bg-card/60 opacity-70 hover:opacity-100"
            }`}
          >
            <TechVisual
              type={v}
              code={`0${idx + 1}`}
              aspect="4/3"
              className="pointer-events-none"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
