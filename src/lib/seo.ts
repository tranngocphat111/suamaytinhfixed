import type { Metadata } from "next";
import type {
  BlogPost,
  ProductItem,
  ServiceItem,
  ServiceSku,
  StoreInfo,
} from "@/lib/types";
import { getVisualImageUrl } from "@/lib/types";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://suamaytinhfixed.com");

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
export const SITE_NAME = "FIXED";

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return `${SITE_URL}/images/og-fixed.png?v=2`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function stripBrandSuffix(title: string): string {
  return title
    .replace(/\s*[\|\-–—]\s*FIXED(\s*[—\-]\s*Sửa Máy Tính.*)?$/i, "")
    .trim();
}

export function trimMetaDescription(text: string, maxLength = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-–—\s]+$/, "")}…`;
}

export function formatDateVi(raw?: string | null): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return trimmed;
}

export function toIsoDate(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.length === 10 ? `${trimmed}T08:00:00+07:00` : trimmed;
  }
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}T08:00:00+07:00`;
  return undefined;
}

export function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractTimeRange(
  hoursText: string | undefined,
  fallbackOpens: string,
  fallbackCloses: string
): { opens: string; closes: string } {
  const match = (hoursText || "").match(
    /(\d{1,2}:\d{2})\s*[–\-~]\s*(\d{1,2}:\d{2})/
  );
  if (match) {
    const pad = (t: string) => (t.length === 4 ? `0${t}` : t);
    return { opens: pad(match[1]), closes: pad(match[2]) };
  }
  return { opens: fallbackOpens, closes: fallbackCloses };
}

export function buildOpenGraph(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  alt?: string;
  type?: "website" | "article";
}): NonNullable<Metadata["openGraph"]> {
  const imgUrl = opts.image || "/images/og-fixed.png?v=2";
  return {
    type: opts.type ?? "website",
    locale: "vi_VN",
    siteName: SITE_NAME,
    url: opts.path,
    title: opts.title,
    description: opts.description,
    images: [
      {
        url: imgUrl,
        width: 1200,
        height: 630,
        alt: opts.alt || opts.title,
      },
    ],
  };
}

export function buildLocalBusinessSchema(storeInfo: StoreInfo) {
  const sameAs = [storeInfo.facebookUrl, storeInfo.zaloUrl].filter(Boolean);
  const weekday = extractTimeRange(storeInfo.hoursWeekday, "08:00", "20:00");
  const weekend = extractTimeRange(storeInfo.hoursWeekend, "08:30", "17:30");

  return {
    "@context": "https://schema.org",
    "@type": "ComputerStore",
    "@id": `${SITE_URL}/#localbusiness`,
    name: storeInfo.fullName || "Sửa Máy Tính Fixed",
    alternateName: storeInfo.brand || "FIXED",
    description:
      "Trung tâm sửa chữa, nâng cấp laptop & PC tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM. Kiểm tra miễn phí, báo giá minh bạch, sửa lấy liền.",
    url: SITE_URL,
    telephone: storeInfo.hotlineDisplay || "0909 450 122",
    email: storeInfo.email || "sualaptopfixed@gmail.com",
    image: toAbsoluteUrl("/images/og-fixed.png?v=2"),
    logo: toAbsoluteUrl("/images/og-fixed.png?v=2"),
    priceRange: "100.000₫ - 25.000.000₫",
    address: {
      "@type": "PostalAddress",
      streetAddress: "243 Tân Sơn Nhì, Phường Tân Sơn Nhì",
      addressLocality: "Quận Tân Phú",
      addressRegion: "TP. Hồ Chí Minh",
      addressCountry: "VN",
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Quận Tân Phú" },
      { "@type": "City", name: "TP. Hồ Chí Minh" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: weekday.opens,
        closes: weekday.closes,
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: weekend.opens,
        closes: weekend.closes,
      },
    ],
    sameAs,
  };
}

export function buildWebSiteSchema(storeInfo: StoreInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: storeInfo.fullName || "Sửa Máy Tính Fixed",
    url: SITE_URL,
    inLanguage: "vi-VN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/tim-kiem?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs: { q: string; a: string }[]) {
  if (!faqs || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
}

export function buildServiceSchema(
  service: ServiceItem,
  storeInfo: StoreInfo,
  path: string
) {
  const img = toAbsoluteUrl(
    service.imageUrl || getVisualImageUrl(service.visual)
  );
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: service.category,
    url: toAbsoluteUrl(path),
    image: img,
    provider: {
      "@type": "ComputerStore",
      "@id": `${SITE_URL}/#localbusiness`,
      name: storeInfo.fullName || "Sửa Máy Tính Fixed",
      telephone: storeInfo.hotlineDisplay,
    },
    areaServed: {
      "@type": "City",
      name: "TP. Hồ Chí Minh",
    },
    ...(service.priceFrom
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "VND",
            price: String(service.priceFrom),
            availability: "https://schema.org/InStock",
            url: toAbsoluteUrl(path),
          },
        }
      : {}),
  };
}

export function buildServiceSkuSchema(
  sku: ServiceSku,
  parentService: ServiceItem,
  storeInfo: StoreInfo,
  path: string
) {
  const img = toAbsoluteUrl(sku.imageUrl || getVisualImageUrl(sku.visual));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: sku.name,
    description:
      sku.description ||
      `${sku.name} lấy liền trong ${sku.turnaround}, bảo hành ${sku.warranty} tại 243 Tân Sơn Nhì, Tân Phú.`,
    serviceType: parentService.title,
    url: toAbsoluteUrl(path),
    image: img,
    provider: {
      "@type": "ComputerStore",
      "@id": `${SITE_URL}/#localbusiness`,
      name: storeInfo.fullName || "Sửa Máy Tính Fixed",
      telephone: storeInfo.hotlineDisplay,
    },
    ...(sku.price
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "VND",
            price: String(sku.price),
            availability: "https://schema.org/InStock",
            url: toAbsoluteUrl(path),
          },
        }
      : {}),
  };
}

function resolveProductCondition(condition: string): string {
  const c = (condition || "").trim();
  const isLikeNewOrUsed = /like\s*new|cũ|đã qua sử dụng|9\d%|used/i.test(c);
  if (isLikeNewOrUsed) return "https://schema.org/UsedCondition";
  if (/mới\s*100%|new\s*100%|brand\s*new|nguyên\s*seal|mới\b/i.test(c)) {
    return "https://schema.org/NewCondition";
  }
  return "https://schema.org/UsedCondition";
}

export function buildProductSchema(
  product: ProductItem,
  storeInfo: StoreInfo,
  path: string
) {
  const images = [
    toAbsoluteUrl(product.imageUrl || getVisualImageUrl(product.visual)),
    ...(product.gallery || []).map((g) => toAbsoluteUrl(g)),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: `${product.name} — ${product.shortSpec}. ${product.condition}, ${product.warranty}.`,
    image: Array.from(new Set(images)),
    brand: {
      "@type": "Brand",
      name: product.brand || "FIXED",
    },
    offers: {
      "@type": "Offer",
      url: toAbsoluteUrl(path),
      priceCurrency: "VND",
      price: String(product.price),
      itemCondition: resolveProductCondition(product.condition),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: storeInfo.fullName || "Sửa Máy Tính Fixed",
      },
    },
  };
}

export function buildBlogPostingSchema(
  post: BlogPost,
  storeInfo: StoreInfo,
  path: string
) {
  const img = toAbsoluteUrl(post.coverUrl || getVisualImageUrl(post.visual));
  const cleanHeadline = stripBrandSuffix(post.title);
  const datePublished = toIsoDate(post.date) || post.updatedAt;
  const dateModified = post.updatedAt || datePublished;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: cleanHeadline,
    description: trimMetaDescription(post.metaDescription || post.excerpt),
    image: [img],
    inLanguage: "vi-VN",
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toAbsoluteUrl(path),
    },
    author: {
      "@type": "Person",
      name: post.author || "Kỹ thuật viên Fixed",
    },
    publisher: {
      "@type": "Organization",
      name: storeInfo.fullName || "Sửa Máy Tính Fixed",
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/images/og-fixed.png?v=2"),
      },
    },
  };
}
