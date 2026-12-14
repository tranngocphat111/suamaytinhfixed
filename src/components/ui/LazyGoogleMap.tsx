"use client";

import React, { useState } from "react";
import { MapPin, ExternalLink, Navigation } from "lucide-react";

interface LazyGoogleMapProps {
  embedUrl: string;
  mapsUrl: string;
  address: string;
  title?: string;
  heightClass?: string;
}

export function LazyGoogleMap({
  embedUrl,
  mapsUrl,
  address,
  title = "Bản đồ Sửa máy tính Fixed - 243 Tân Sơn Nhì",
  heightClass = "h-52",
}: LazyGoogleMapProps) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <div className="overflow-hidden border border-card-border bg-stage">
        <iframe
          title={title}
          src={embedUrl}
          className={`${heightClass} w-full`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-card-border bg-stage engineering-grid-dense p-5 text-center ${heightClass}`}
    >
      <div className="flex h-10 w-10 items-center justify-center border border-foreground/20 bg-card text-foreground">
        <MapPin className="h-5 w-5" />
      </div>
      <p className="mt-3 max-w-xs text-xs font-semibold leading-snug text-foreground">
        {address}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="inline-flex items-center gap-1.5 bg-primary-solid px-3.5 py-2 font-mono text-xs font-semibold text-primary-solid-text transition-opacity hover:opacity-85"
        >
          <Navigation className="h-3.5 w-3.5" />
          Xem bản đồ tương tác
        </button>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-card-border bg-card px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-foreground"
        >
          Mở Google Maps
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
