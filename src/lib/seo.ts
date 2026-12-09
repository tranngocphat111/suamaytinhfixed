import type { BlogPost, ProductItem, ServiceItem, ServiceSku, StoreInfo } from "@/lib/types";
import { getVisualImageUrl } from "@/lib/types";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://suamaytinhfixed.com");

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return `${SITE_URL}/images/og-fixed.png?v=2`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function trimMetaDescription(text: string, maxLength = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-–—\s]+$/, "")}…`;
}

export function buildLocalBusinessSchema(storeInfo: StoreInfo) {
  const sameAs = [storeInfo.facebookUrl, storeInfo.zaloUrl].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "ComputerRepair",
    "@id": `${SITE_URL}/#localbusiness`,
    name: storeInfo.fullName || "Sửa Máy Tính Fixed",
    alternateName: storeInfo.brand || "FIXED",
    description:
      "Trung tâm sửa chữa, nâng cấp laptop & PC tại 243 Tân Sơn Nhì, Tân Phú, TP.HCM. Kiểm tra miễn phí, báo giá minh bạch, sửa lấy liền, bảo hành uy tín.",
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
        opens: "08:00",
        closes: "21:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "08:30",
        closes: "18:00",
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
  const img = toAbsoluteUrl(service.imageUrl || getVisualImageUrl(service.visual));
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: service.category,
    url: toAbsoluteUrl(path),
    image: img,
    provider: {
      "@type": "ComputerRepair",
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
      "@type": "ComputerRepair",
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
      itemCondition: /mới 100%|new/i.test(product.condition)
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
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
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.metaTitle || post.title,
    description: trimMetaDescription(post.metaDescription || post.excerpt),
    image: [img],
    inLanguage: "vi-VN",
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
