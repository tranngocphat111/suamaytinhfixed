import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  BLOG_POSTS,
  INITIAL_LEADS,
  PRODUCTS,
  REVIEWS,
  SERVICES,
  STORE_INFO,
  getSkuSlug,
  getVisualImageUrl,
} from "../src/data/mockData";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding FIXED production database on Neon PostgreSQL...");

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

  // 2. Seed Site Settings
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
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
  console.log("✓ Site settings seeded");

  // 3. Seed 15 Services + all Sub-Service Items (SKUs)
  let skuCount = 0;
  for (let i = 0; i < SERVICES.length; i++) {
    const svc = SERVICES[i];
    const savedService = await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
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
        imageUrl: getVisualImageUrl(svc.visual),
        brands: svc.brands,
        commonIssues: svc.commonIssues,
        faqs: svc.faqs,
        sortOrder: i,
      },
    });

    for (let j = 0; j < svc.skus.length; j++) {
      const sku = svc.skus[j];
      const skuSlug = getSkuSlug(sku);
      await prisma.serviceItem.upsert({
        where: { slug: skuSlug },
        update: {},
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
          imageUrl: getVisualImageUrl(sku.visual),
          description: sku.description || "",
          specs: sku.specs || [],
          active: true,
          sortOrder: j,
        },
      });
      skuCount++;
    }
  }
  console.log(`✓ Seeded ${SERVICES.length} services and ${skuCount} sub-service items`);

  // 4. Seed Products
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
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
        imageUrl: getVisualImageUrl(p.visual),
        gallery: p.galleryVisuals.map((v) => getVisualImageUrl(v)),
        specs: p.specs,
        highlights: p.highlights,
        sortOrder: i,
      },
    });
  }
  console.log(`✓ Seeded ${PRODUCTS.length} products`);

  // 5. Seed Blog Posts
  for (const post of BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        slug: post.slug,
        title: post.title,
        category: post.category,
        date: post.date,
        readTime: post.readTime,
        author: "Kỹ thuật viên Fixed",
        excerpt: post.excerpt,
        coverUrl: getVisualImageUrl(post.visual),
        sections: post.sections,
        metaTitle: `${post.title} | FIXED`,
        metaDescription: post.excerpt,
        keywords: "sửa laptop tân phú, nâng cấp laptop, sửa máy tính fixed",
        published: true,
      },
    });
  }
  console.log(`✓ Seeded ${BLOG_POSTS.length} blog posts`);

  // 6. Seed Initial Leads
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
  console.log(`✓ Seeded ${INITIAL_LEADS.length} initial leads`);

  console.log("Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
