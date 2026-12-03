import { prisma } from "@/lib/prisma";
import {
  BLOG_POSTS,
  PRODUCTS,
  SERVICES,
  STORE_INFO,
  findServiceSkuBySlug as findMockSku,
  type BlogPost,
  type ProductItem,
  type ServiceItem,
  type ServiceSku,
} from "@/data/mockData";
import type { VisualType } from "@/components/brand/TechVisual";

const URL_TO_VISUAL: Record<string, VisualType> = {
  "/images/hero-laptop.jpg": "hero-laptop",
  "/images/hud-mainboard.jpg": "hud-mainboard",
  "/images/workshop-repair.jpg": "workshop-repair",
  "/images/laptop-office.jpg": "laptop-office",
  "/images/laptop-gaming.jpg": "laptop-gaming",
  "/images/laptop-creator.jpg": "laptop-creator",
  "/images/ram-ssd.jpg": "ram-ssd",
  "/images/screen-repair.jpg": "screen",
  "/images/keyboard-led.jpg": "keyboard",
  "/images/cooling-fan.jpg": "cooling",
  "/images/software-os.jpg": "software",
  "/images/mainboard-ic.jpg": "mainboard-ic",
};

function inferVisual(url?: string | null, fallback: VisualType = "workshop-repair"): VisualType {
  if (!url) return fallback;
  return URL_TO_VISUAL[url] ?? fallback;
}

const DEFAULT_SPECS: ProductItem["specs"] = {
  cpu: "",
  gpu: "",
  ram: "",
  storage: "",
  display: "",
  battery: "",
  os: "",
  weight: "",
  warranty: "",
};

function mapServiceItem(row: {
  id: string;
  slug: string;
  name: string;
  brand: string;
  subType: string;
  price: number | null;
  priceLabel: string;
  turnaround: string;
  warranty: string;
  imageUrl: string;
  description: string;
  specs: unknown;
}): ServiceSku {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    subType: row.subType,
    price: row.price,
    priceLabel: row.priceLabel,
    turnaround: row.turnaround,
    warranty: row.warranty,
    visual: inferVisual(row.imageUrl),
    imageUrl: row.imageUrl || undefined,
    description: row.description || undefined,
    specs: Array.isArray(row.specs) && row.specs.length > 0
      ? (row.specs as { label: string; value: string }[])
      : undefined,
  };
}

function mapService(row: {
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  featured: boolean;
  priceFrom: number | null;
  priceText: string;
  turnaround: string;
  warranty: string;
  summary: string;
  description: string;
  imageUrl: string;
  brands: unknown;
  commonIssues: unknown;
  faqs: unknown;
  items?: {
    id: string;
    slug: string;
    name: string;
    brand: string;
    subType: string;
    price: number | null;
    priceLabel: string;
    turnaround: string;
    warranty: string;
    imageUrl: string;
    description: string;
    specs: unknown;
  }[];
}): ServiceItem {
  return {
    slug: row.slug,
    code: row.code,
    title: row.title,
    shortTitle: row.shortTitle || row.title,
    category: (row.category || "Sửa chữa") as ServiceItem["category"],
    featured: Boolean(row.featured),
    priceFrom: row.priceFrom,
    priceText: row.priceText,
    turnaround: row.turnaround,
    warranty: row.warranty,
    summary: row.summary,
    description: row.description,
    visual: inferVisual(row.imageUrl),
    imageUrl: row.imageUrl || undefined,
    brands: Array.isArray(row.brands) ? (row.brands as string[]) : [],
    commonIssues: Array.isArray(row.commonIssues)
      ? (row.commonIssues as { title: string; detail: string }[])
      : [],
    skus: Array.isArray(row.items) ? row.items.map(mapServiceItem) : [],
    faqs: Array.isArray(row.faqs) ? (row.faqs as { q: string; a: string }[]) : [],
  };
}

function mapProduct(row: {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  productType: string;
  useCase: string;
  price: number;
  oldPrice: number | null;
  condition: string;
  warranty: string;
  shortSpec: string;
  featured: boolean;
  inStock: boolean;
  imageUrl: string;
  gallery: unknown;
  specs: unknown;
  highlights: unknown;
}): ProductItem {
  const gallery =
    Array.isArray(row.gallery) && row.gallery.length > 0
      ? (row.gallery as string[])
      : [row.imageUrl || "/images/laptop-office.jpg"];
  const rawSpecs =
    row.specs && typeof row.specs === "object"
      ? (row.specs as Partial<ProductItem["specs"]>)
      : {};

  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    brand: (row.brand || "Dell") as ProductItem["brand"],
    productType: (row.productType === "Linh kiện" ? "Linh kiện" : "Laptop") as ProductItem["productType"],
    useCase: (row.useCase || "Văn phòng") as ProductItem["useCase"],
    price: Number(row.price || 0),
    oldPrice: row.oldPrice ?? undefined,
    condition: row.condition,
    warranty: row.warranty,
    shortSpec: row.shortSpec,
    featured: Boolean(row.featured),
    inStock: Boolean(row.inStock),
    visual: inferVisual(row.imageUrl, "laptop-office"),
    imageUrl: row.imageUrl || undefined,
    galleryVisuals: gallery.map((g) => inferVisual(g, "laptop-office")),
    gallery,
    specs: { ...DEFAULT_SPECS, ...rawSpecs },
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
  };
}

function mapBlogPost(row: {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  excerpt: string;
  coverUrl: string;
  metaTitle: string;
  metaDescription: string;
  sections: unknown;
}): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    category: (row.category || "Mẹo dùng máy") as BlogPost["category"],
    date: row.date,
    readTime: row.readTime,
    author: row.author || "Kỹ thuật viên Fixed",
    excerpt: row.excerpt,
    visual: inferVisual(row.coverUrl, "workshop-repair"),
    coverUrl: row.coverUrl || undefined,
    metaTitle: row.metaTitle || undefined,
    metaDescription: row.metaDescription || undefined,
    sections: Array.isArray(row.sections)
      ? (row.sections as { heading: string; content: string }[])
      : [],
  };
}

export async function getActiveServices(): Promise<ServiceItem[]> {
  try {
    const rows = await prisma.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        items: {
          where: { active: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
    return rows.map(mapService);
  } catch (err) {
    console.error("getActiveServices fallback:", err);
    return SERVICES;
  }
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  try {
    const row = await prisma.service.findFirst({
      where: { slug, active: true },
      include: {
        items: {
          where: { active: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
    return row ? mapService(row) : null;
  } catch (err) {
    console.error("getServiceBySlug fallback:", err);
    return SERVICES.find((s) => s.slug === slug) ?? null;
  }
}

export async function getServiceSkuBySlug(
  slug: string
): Promise<{ service: ServiceItem; sku: ServiceSku } | null> {
  try {
    const item = await prisma.serviceItem.findFirst({
      where: { slug, active: true },
      include: {
        service: {
          include: {
            items: {
              where: { active: true },
              orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
            },
          },
        },
      },
    });
    if (!item || !item.service) return null;
    return {
      service: mapService(item.service),
      sku: mapServiceItem(item),
    };
  } catch (err) {
    console.error("getServiceSkuBySlug fallback:", err);
    return findMockSku(slug);
  }
}

export async function getProducts(): Promise<ProductItem[]> {
  try {
    const rows = await prisma.product.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(mapProduct);
  } catch (err) {
    console.error("getProducts fallback:", err);
    return PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<ProductItem | null> {
  try {
    const row = await prisma.product.findUnique({ where: { slug } });
    return row ? mapProduct(row) : null;
  } catch (err) {
    console.error("getProductBySlug fallback:", err);
    return PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  try {
    const rows = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(mapBlogPost);
  } catch (err) {
    console.error("getPublishedBlogPosts fallback:", err);
    return BLOG_POSTS;
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const row = await prisma.blogPost.findFirst({
      where: { slug, published: true },
    });
    return row ? mapBlogPost(row) : null;
  } catch (err) {
    console.error("getBlogPostBySlug fallback:", err);
    return BLOG_POSTS.find((b) => b.slug === slug) ?? null;
  }
}

export async function getStoreInfo() {
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    if (!row) return STORE_INFO;
    return {
      ...STORE_INFO,
      brand: row.brand || STORE_INFO.brand,
      fullName: row.fullName || STORE_INFO.fullName,
      tagline: row.tagline || STORE_INFO.tagline,
      hotlineDisplay: row.hotlineDisplay || STORE_INFO.hotlineDisplay,
      hotlineRaw: row.hotlineRaw || STORE_INFO.hotlineRaw,
      zaloUrl: row.zaloUrl || STORE_INFO.zaloUrl,
      email: row.email || STORE_INFO.email,
      facebookUrl: row.facebookUrl || STORE_INFO.facebookUrl,
      facebookHandle: row.facebookHandle || STORE_INFO.facebookHandle,
      address: row.address || STORE_INFO.address,
      shortAddress: row.shortAddress || STORE_INFO.shortAddress,
      hoursWeekday: row.hoursWeekday || STORE_INFO.hoursWeekday,
      hoursWeekend: row.hoursWeekend || STORE_INFO.hoursWeekend,
    };
  } catch {
    return STORE_INFO;
  }
}
