import { PrismaClient } from "@prisma/client";

const sourceUrl = process.env.SOURCE_DATABASE_URL?.trim();
const targetUrl = process.env.TARGET_DATABASE_URL?.trim();

if (!sourceUrl || !targetUrl) {
  console.error(
    "Missing SOURCE_DATABASE_URL or TARGET_DATABASE_URL environment variables."
  );
  process.exit(1);
}

if (sourceUrl === targetUrl) {
  console.log("Source and target DATABASE_URL are identical. Skipping migration.");
  process.exit(0);
}

const source = new PrismaClient({
  datasources: { db: { url: sourceUrl } },
});

const target = new PrismaClient({
  datasources: { db: { url: targetUrl } },
});

async function migrate() {
  console.log("-> Connecting to source (Neon) and target (VPS PostgreSQL)...");

  const [
    adminUsers,
    siteSettings,
    pricingGroups,
    services,
    serviceItems,
    products,
    blogPosts,
    leads,
    mediaAssets,
  ] = await Promise.all([
    source.adminUser.findMany(),
    source.siteSetting.findMany(),
    source.pricingGroup.findMany(),
    source.service.findMany(),
    source.serviceItem.findMany(),
    source.product.findMany(),
    source.blogPost.findMany(),
    source.lead.findMany(),
    source.mediaAsset.findMany(),
  ]);

  console.log("-> Read from Neon:", {
    adminUsers: adminUsers.length,
    siteSettings: siteSettings.length,
    pricingGroups: pricingGroups.length,
    services: services.length,
    serviceItems: serviceItems.length,
    products: products.length,
    blogPosts: blogPosts.length,
    leads: leads.length,
    mediaAssets: mediaAssets.length,
  });

  // Clear target tables in safe foreign-key order before copying exact records
  await target.$transaction([
    target.serviceItem.deleteMany(),
    target.service.deleteMany(),
    target.product.deleteMany(),
    target.blogPost.deleteMany(),
    target.lead.deleteMany(),
    target.pricingGroup.deleteMany(),
    target.mediaAsset.deleteMany(),
    target.siteSetting.deleteMany(),
    target.adminUser.deleteMany(),
  ]);

  if (adminUsers.length > 0) {
    await target.adminUser.createMany({ data: adminUsers });
  }
  if (siteSettings.length > 0) {
    for (const s of siteSettings) {
      await target.siteSetting.create({ data: s });
    }
  }
  if (pricingGroups.length > 0) {
    for (const pg of pricingGroups) {
      await target.pricingGroup.create({ data: pg });
    }
  }
  if (services.length > 0) {
    for (const svc of services) {
      await target.service.create({ data: svc });
    }
  }
  if (serviceItems.length > 0) {
    for (const item of serviceItems) {
      await target.serviceItem.create({ data: item });
    }
  }
  if (products.length > 0) {
    for (const p of products) {
      await target.product.create({ data: p });
    }
  }
  if (blogPosts.length > 0) {
    for (const b of blogPosts) {
      await target.blogPost.create({ data: b });
    }
  }
  if (leads.length > 0) {
    await target.lead.createMany({ data: leads });
  }
  if (mediaAssets.length > 0) {
    await target.mediaAsset.createMany({ data: mediaAssets });
  }

  console.log("✓ Migrated 100% of records from Neon to local VPS PostgreSQL!");
}

migrate()
  .catch((err) => {
    console.error("Migration error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await source.$disconnect();
    await target.$disconnect();
  });
