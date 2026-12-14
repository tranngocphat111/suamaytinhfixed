import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

const POLICY_LAST_MOD = new Date("2026-12-15T00:00:00.000Z");

function maxDate(dates: (Date | null | undefined)[], fallback: Date): Date {
  let latest = 0;
  for (const d of dates) {
    if (d && d.getTime() > latest) latest = d.getTime();
  }
  return latest > 0 ? new Date(latest) : fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const [services, serviceItems, products, posts, pricingGroups, setting] =
      await Promise.all([
        prisma.service.findMany({
          where: { active: true },
          select: { slug: true, updatedAt: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.serviceItem.findMany({
          where: { active: true, service: { active: true } },
          select: { slug: true, updatedAt: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        }),
        prisma.product.findMany({
          select: { slug: true, updatedAt: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        }),
        prisma.blogPost.findMany({
          where: { published: true },
          select: { slug: true, updatedAt: true },
          orderBy: [{ createdAt: "desc" }],
        }),
        prisma.pricingGroup.findMany({
          select: { updatedAt: true },
        }),
        prisma.siteSetting.findUnique({
          where: { id: "default" },
          select: { updatedAt: true },
        }),
      ]);

    const servicesLastMod = maxDate(
      [...services.map((s) => s.updatedAt), ...serviceItems.map((i) => i.updatedAt)],
      POLICY_LAST_MOD
    );
    const pricingLastMod = maxDate(
      pricingGroups.map((g) => g.updatedAt),
      POLICY_LAST_MOD
    );
    const productsLastMod = maxDate(
      products.map((p) => p.updatedAt),
      POLICY_LAST_MOD
    );
    const blogLastMod = maxDate(
      posts.map((p) => p.updatedAt),
      POLICY_LAST_MOD
    );
    const contactLastMod = setting?.updatedAt ?? POLICY_LAST_MOD;
    const homeLastMod = maxDate(
      [servicesLastMod, pricingLastMod, productsLastMod, blogLastMod, contactLastMod],
      POLICY_LAST_MOD
    );

    const staticRoutes: MetadataRoute.Sitemap = [
      {
        url: SITE_URL,
        lastModified: homeLastMod,
        changeFrequency: "daily",
        priority: 1.0,
      },
      {
        url: `${SITE_URL}/dich-vu`,
        lastModified: servicesLastMod,
        changeFrequency: "weekly",
        priority: 0.9,
      },
      {
        url: `${SITE_URL}/bao-gia`,
        lastModified: pricingLastMod,
        changeFrequency: "weekly",
        priority: 0.9,
      },
      {
        url: `${SITE_URL}/san-pham`,
        lastModified: productsLastMod,
        changeFrequency: "daily",
        priority: 0.85,
      },
      {
        url: `${SITE_URL}/blog`,
        lastModified: blogLastMod,
        changeFrequency: "daily",
        priority: 0.85,
      },
      {
        url: `${SITE_URL}/lien-he`,
        lastModified: contactLastMod,
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/chinh-sach-bao-hanh`,
        lastModified: POLICY_LAST_MOD,
        changeFrequency: "yearly",
        priority: 0.5,
      },
      {
        url: `${SITE_URL}/chinh-sach-bao-mat`,
        lastModified: POLICY_LAST_MOD,
        changeFrequency: "yearly",
        priority: 0.4,
      },
      {
        url: `${SITE_URL}/dieu-khoan-su-dung`,
        lastModified: POLICY_LAST_MOD,
        changeFrequency: "yearly",
        priority: 0.4,
      },
    ];

    const serviceUrls: MetadataRoute.Sitemap = services.map((s) => ({
      url: `${SITE_URL}/dich-vu/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const skuUrls: MetadataRoute.Sitemap = serviceItems.map((item) => ({
      url: `${SITE_URL}/dich-vu/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

    const productUrls: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${SITE_URL}/san-pham/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const blogUrls: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [
      ...staticRoutes,
      ...serviceUrls,
      ...skuUrls,
      ...productUrls,
      ...blogUrls,
    ];
  } catch {
    return [
      {
        url: SITE_URL,
        lastModified: POLICY_LAST_MOD,
        changeFrequency: "daily",
        priority: 1.0,
      },
    ];
  }
}
