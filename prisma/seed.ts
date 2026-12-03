import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { existsSync, readFileSync } from "fs";
import path from "path";
import { uploadImageFile } from "../src/lib/storage";
import {
  BLOG_POSTS,
  INITIAL_LEADS,
  PRICING_GROUPS,
  PRODUCTS,
  REVIEWS,
  SERVICES,
  STORE_INFO,
  STUDIO_IMAGE_LIBRARY,
  getSkuSlug,
  getVisualImageUrl,
} from "./seed-data";

const prisma = new PrismaClient();

async function ensureCloudinaryCatalog(): Promise<Map<string, string>> {
  const urlMap = new Map<string, string>();
  const existing = await prisma.mediaAsset.findMany({
    where: { localPath: { not: null } },
  });
  for (const row of existing) {
    if (row.localPath) urlMap.set(row.localPath, row.url);
  }

  for (const item of STUDIO_IMAGE_LIBRARY) {
    const localPath = item.url;
    if (urlMap.has(localPath)) {
      continue;
    }

    const absPath = path.join(process.cwd(), "public", localPath.replace(/^\//, ""));
    let finalUrl = localPath;
    let provider: "cloudinary" | "local" = "local";

    if (existsSync(absPath)) {
      const buf = readFileSync(absPath);
      const ext = path.extname(absPath).toLowerCase();
      const mime =
        ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      const file = new File([buf], path.basename(absPath), { type: mime });
      const uploaded = await uploadImageFile(file, "suamaytinhfixed/catalog");
      finalUrl = uploaded.url;
      provider = uploaded.provider;
      console.log(`  ↑ Uploaded ${localPath} -> ${provider}: ${finalUrl}`);
    }

    await prisma.mediaAsset.upsert({
      where: { localPath },
      update: { url: finalUrl, label: item.label, provider },
      create: {
        label: item.label,
        localPath,
        url: finalUrl,
        provider,
      },
    });
    urlMap.set(localPath, finalUrl);
  }

  return urlMap;
}

function resolveCloudUrl(
  localUrl: string,
  cloudMap: Map<string, string>
): string {
  return cloudMap.get(localUrl) ?? localUrl;
}

async function main() {
  console.log("=== Importing ALL FIXED data into Neon PostgreSQL & Cloudinary ===");

  // 0. Upload all catalog images to Cloudinary & store in MediaAsset table
  const cloudMap = await ensureCloudinaryCatalog();
  console.log(`✓ Media library synced (${cloudMap.size} Cloudinary assets)`);

  // 1. Seed default Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@suamaytinhfixed.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Fixed@2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      passwordHash,
      name: "Admin Fixed",
      role: "ADMIN",
    },
  });
  console.log(`✓ Admin account ready: ${adminEmail}`);

  // 2. Seed Site Settings & Real Google Maps Reviews
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {
      reviews: REVIEWS,
    },
    create: {
      id: "default",
      brand: STORE_INFO.brand,
      fullName: STORE_INFO.fullName,
      tagline: STORE_INFO.tagline,
      hotlineDisplay: STORE_INFO.hotlineDisplay,
      hotlineRaw: STORE_INFO.hotlineRaw,
      zaloUrl: STORE_INFO.zaloUrl,
      email: STORE_INFO.email,
      facebookUrl: STORE_INFO.facebookUrl,
      facebookHandle: STORE_INFO.facebookHandle,
      mapsUrl: STORE_INFO.mapsUrl,
      mapsEmbedUrl: STORE_INFO.mapsEmbedUrl,
      address: STORE_INFO.address,
      shortAddress: STORE_INFO.shortAddress,
      hoursWeekday: STORE_INFO.hoursWeekday,
      hoursWeekend: STORE_INFO.hoursWeekend,
      reviews: REVIEWS,
    },
  });
  console.log(`✓ Site settings & ${REVIEWS.length} Google Maps reviews synced`);

  // 3. Seed Pricing Groups (Full /bao-gia table)
  for (let i = 0; i < PRICING_GROUPS.length; i++) {
    const group = PRICING_GROUPS[i];
    await prisma.pricingGroup.upsert({
      where: { code: group.code },
      update: {
        title: group.title,
        rows: group.rows as unknown as Prisma.InputJsonValue,
        sortOrder: i,
      },
      create: {
        code: group.code,
        title: group.title,
        rows: group.rows as unknown as Prisma.InputJsonValue,
        sortOrder: i,
      },
    });
  }
  console.log(`✓ Synced ${PRICING_GROUPS.length} pricing groups`);

  // 4. Seed 15 Services + all 58 Sub-Service Items (SKUs) with real Cloudinary URLs
  let skuCount = 0;
  for (let i = 0; i < SERVICES.length; i++) {
    const svc = SERVICES[i];
    const svcCloudImg = resolveCloudUrl(getVisualImageUrl(svc.visual), cloudMap);
    const savedService = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {
        imageUrl: svcCloudImg,
      },
      create: {
        slug: svc.slug,
        code: svc.code,
        title: svc.title,
        shortTitle: svc.shortTitle,
        category: svc.category,
        featured: svc.featured,
        active: true,
        priceFrom: svc.priceFrom,
        priceText: svc.priceText,
        turnaround: svc.turnaround,
        warranty: svc.warranty,
        summary: svc.summary,
        description: svc.description,
        imageUrl: svcCloudImg,
        brands: svc.brands,
        commonIssues: svc.commonIssues,
        faqs: svc.faqs,
        sortOrder: i,
      },
    });

    for (let j = 0; j < svc.skus.length; j++) {
      const sku = svc.skus[j];
      const skuSlug = getSkuSlug(sku);
      const skuCloudImg = resolveCloudUrl(getVisualImageUrl(sku.visual), cloudMap);
      await prisma.serviceItem.upsert({
        where: { slug: skuSlug },
        update: {
          imageUrl: skuCloudImg,
        },
        create: {
          slug: skuSlug,
          serviceId: savedService.id,
          name: sku.name,
          brand: sku.brand,
          subType: sku.subType,
          price: sku.price,
          priceLabel: sku.priceLabel,
          turnaround: sku.turnaround,
          warranty: sku.warranty,
          imageUrl: skuCloudImg,
          description: sku.description || "",
          specs: sku.specs || [],
          active: true,
          sortOrder: j,
        },
      });
      skuCount++;
    }
  }
  console.log(`✓ Synced ${SERVICES.length} services & ${skuCount} sub-service SKUs (Cloudinary CDN)`);

  // 5. Seed Products with real Cloudinary URLs + galleries
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const mainImg = resolveCloudUrl(getVisualImageUrl(p.visual), cloudMap);
    const galleryImgs = p.galleryVisuals.map((v) =>
      resolveCloudUrl(getVisualImageUrl(v), cloudMap)
    );
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        imageUrl: mainImg,
        gallery: galleryImgs,
      },
      create: {
        slug: p.slug,
        sku: p.sku,
        name: p.name,
        brand: p.brand,
        productType: p.productType,
        useCase: p.useCase,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        condition: p.condition,
        warranty: p.warranty,
        shortSpec: p.shortSpec,
        featured: p.featured,
        inStock: p.inStock,
        imageUrl: mainImg,
        gallery: galleryImgs,
        specs: p.specs,
        highlights: p.highlights,
        sortOrder: i,
      },
    });
  }
  console.log(`✓ Synced ${PRODUCTS.length} products (Cloudinary CDN)`);

  // 6. Seed Blog Posts with real Cloudinary covers
  for (const post of BLOG_POSTS) {
    const coverImg = resolveCloudUrl(getVisualImageUrl(post.visual), cloudMap);
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        coverUrl: coverImg,
      },
      create: {
        slug: post.slug,
        title: post.title,
        category: post.category,
        date: post.date,
        readTime: post.readTime,
        author: "Kỹ thuật viên Fixed",
        excerpt: post.excerpt,
        coverUrl: coverImg,
        sections: post.sections,
        metaTitle: `${post.title} | FIXED`,
        metaDescription: post.excerpt,
        keywords: "sửa laptop tân phú, nâng cấp laptop, sửa máy tính fixed",
        published: true,
      },
    });
  }
  console.log(`✓ Synced ${BLOG_POSTS.length} blog posts (Cloudinary CDN)`);

  // 7. Seed Initial Leads
  for (const lead of INITIAL_LEADS) {
    await prisma.lead.upsert({
      where: { code: lead.id },
      update: {},
      create: {
        code: lead.id,
        customerName: lead.customerName,
        phone: lead.phone,
        address: lead.address,
        deviceType: lead.deviceType,
        source: lead.source,
        timeSlot: lead.timeSlot,
        issue: lead.issue,
        status: lead.status,
        technicianNote: lead.technicianNote,
      },
    });
  }
  console.log(`✓ Synced ${INITIAL_LEADS.length} initial leads`);

  console.log("=== ALL DATA IMPORTED TO NEON POSTGRESQL + CLOUDINARY SUCCESSFULLY! ===");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
