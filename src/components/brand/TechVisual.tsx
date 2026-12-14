import React from "react";
import { BatteryCharging, Sparkles } from "lucide-react";

export type VisualType =
  | "hero-laptop"
  | "hud-mainboard"
  | "workshop-repair"
  | "laptop-office"
  | "laptop-gaming"
  | "laptop-creator"
  | "ram-ssd"
  | "screen"
  | "battery"
  | "keyboard"
  | "cooling"
  | "software"
  | "mainboard-ic";

const IMAGE_MAP: Partial<Record<VisualType, string>> = {
  "hero-laptop": "/images/hero-laptop.jpg",
  "hud-mainboard": "/images/hud-mainboard.jpg",
  "workshop-repair": "/images/workshop-repair.jpg",
  "laptop-office": "/images/laptop-office.jpg",
  "laptop-gaming": "/images/laptop-gaming.jpg",
  "laptop-creator": "/images/laptop-creator.jpg",
  "ram-ssd": "/images/ram-ssd.jpg",
  screen: "/images/screen-repair.jpg",
  keyboard: "/images/keyboard-led.jpg",
  cooling: "/images/cooling-fan.jpg",
  software: "/images/software-os.jpg",
  "mainboard-ic": "/images/mainboard-ic.jpg",
};

interface TechVisualProps {
  type?: VisualType;
  imageUrl?: string;
  alt?: string;
  label?: string;
  code?: string;
  className?: string;
  aspect?: "square" | "video" | "4/3" | "wide";
  priority?: boolean;
  inline?: boolean;
}

export function TechVisual({
  type,
  imageUrl,
  alt,
  label,
  code,
  className = "",
  aspect = "4/3",
  priority = false,
  inline = false,
}: TechVisualProps) {
  const aspectClass =
    aspect === "square"
      ? "aspect-square"
      : aspect === "video"
        ? "aspect-video"
        : aspect === "wide"
          ? "aspect-[16/10]"
          : "aspect-[4/3]";

  const src =
    imageUrl && imageUrl.trim() && imageUrl !== "__battery_fallback__"
      ? imageUrl.trim()
      : type
        ? IMAGE_MAP[type]
        : undefined;

  const altText = alt?.trim() || label?.trim() || "Sửa Máy Tính Fixed";
  const Wrapper = inline ? "span" : "div";

  if (src) {
    return (
      <Wrapper
        className={`relative block overflow-hidden bg-stage ${aspectClass} ${className}`}
      >
        <img
          src={src}
          alt={altText}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {code && (
          <span className="absolute top-3 left-3 border border-foreground/15 bg-card/95 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
            {code}
          </span>
        )}
      </Wrapper>
    );
  }

  const Icon = type === "battery" ? BatteryCharging : Sparkles;

  return (
    <Wrapper
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-stage engineering-grid-dense p-6 ${aspectClass} ${className}`}
    >
      <span className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t border-l border-foreground/25" />
      <span className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-t border-r border-foreground/25" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-foreground/25" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-foreground/25" />

      {code && (
        <span className="absolute top-3.5 left-5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          {code}
        </span>
      )}

      <span className="relative flex h-24 w-24 items-center justify-center rounded-full border border-foreground/15 bg-card/85 transition-transform duration-500 group-hover:scale-105">
        <span className="absolute inset-2 rounded-full border border-dashed border-foreground/15" />
        <Icon className="h-9 w-9 stroke-[1.5] text-foreground" />
      </span>

      <span className="mt-4 block text-center">
        <span className="block font-mono text-xs font-medium uppercase tracking-[0.12em] text-foreground/80">
          {type === "battery" ? "LI-POLYMER · OEM CELL" : "FIXED PRECISION"}
        </span>
        {label && (
          <span className="mt-0.5 block font-mono text-xs text-muted">
            {label}
          </span>
        )}
      </span>
    </Wrapper>
  );
}
