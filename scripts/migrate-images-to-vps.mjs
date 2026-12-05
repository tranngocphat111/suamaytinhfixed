import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const uploadDir =
  process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), "public", "uploads");

const prisma = new PrismaClient();
const urlMap = new Map();

function isCloudinaryUrl(u) {
  return typeof u === "string" && u.includes("res.cloudinary.com/");
}

function toDownloadUrl(u) {
  // Force WebP format from Cloudinary so local VPS files are crisp & compact
  if (u.includes("/upload/f_auto,q_auto/")) {
    return u.replace("/upload/f_auto,q_auto/", "/upload/f_webp,q_auto/");
  }
  if (u.includes("/upload/")) {
    return u.replace("/upload/", "/upload/f_webp,q_auto/");
  }
  return u;
}

async function downloadToLocal(cloudinaryUrl) {
  if (urlMap.has(cloudinaryUrl)) return urlMap.get(cloudinaryUrl);

  const hash = crypto
    .createHash("sha1")
    .update(cloudinaryUrl)
    .digest("hex")
    .slice(0, 12);

  const rawBase = path
    .basename(cloudinaryUrl.split("?")[0])
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);

  const filename = `${rawBase || "img"}-${hash}.webp`;
  const destPath = path.join(uploadDir, filename);
  const localUrl = `/uploads/${filename}`;

  if (!existsSync(destPath)) {
    const fetchUrl = toDownloadUrl(cloudinaryUrl);
    const res = await fetch(fetchUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${fetchUrl} (${res.status})`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(destPath, buf);
    console.log(`  ✓ Saved ${filename} (${Math.round(buf.length / 1024)} KB)`);
  } else {
    console.log(`  • Exists ${filename}`);
  }

  urlMap.set(cloudinaryUrl, localUrl);
  return localUrl;
}

async function rewriteString(str) {
  if (typeof str !== "string" || !str.includes("res.cloudinary.com/")) {
    return str;
  }
  const matches = str.match(/https:\/\/res\.cloudinary\.com\/[^\s"'<>)]+/g);
  if (!matches) return str;
  let updated = str;
  for (const m of new Set(matches)) {
    const localUrl = await downloadToLocal(m);
    updated = updated.split(m).join(localUrl);
  }
  return updated;
}

async function run() {
  await mkdir(uploadDir, { recursive: true });
  console.log(`-> Migrating Cloudinary images into: ${uploadDir}`);

  // 1. Services
  const services = await prisma.service.findMany();
  for (const s of services) {
    if (isCloudinaryUrl(s.imageUrl)) {
      const nextUrl = await downloadToLocal(s.imageUrl);
      await prisma.service.update({
        where: { id: s.id },
        data: { imageUrl: nextUrl },
      });
    }
  }

  // 2. Service Items
  const items = await prisma.serviceItem.findMany();
  for (const item of items) {
    if (isCloudinaryUrl(item.imageUrl)) {
      const nextUrl = await downloadToLocal(item.imageUrl);
      await prisma.serviceItem.update({
        where: { id: item.id },
        data: { imageUrl: nextUrl },
      });
    }
  }

  // 3. Products (imageUrl + gallery[])
  const products = await prisma.product.findMany();
  for (const p of products) {
    let changed = false;
    let nextImg = p.imageUrl;
    if (isCloudinaryUrl(p.imageUrl)) {
      nextImg = await downloadToLocal(p.imageUrl);
      changed = true;
    }
    let nextGallery = p.gallery;
    if (Array.isArray(p.gallery)) {
      const mapped = [];
      for (const g of p.gallery) {
        if (isCloudinaryUrl(g)) {
          mapped.push(await downloadToLocal(g));
          changed = true;
        } else {
          mapped.push(g);
        }
      }
      nextGallery = mapped;
    }
    if (changed) {
      await prisma.product.update({
        where: { id: p.id },
        data: { imageUrl: nextImg, gallery: nextGallery },
      });
    }
  }

  // 4. Blog Posts (coverUrl + inline images in sections)
  const posts = await prisma.blogPost.findMany();
  for (const post of posts) {
    let changed = false;
    let nextCover = post.coverUrl;
    if (isCloudinaryUrl(post.coverUrl)) {
      nextCover = await downloadToLocal(post.coverUrl);
      changed = true;
    }
    let nextSections = post.sections;
    if (Array.isArray(post.sections)) {
      const mapped = [];
      for (const sec of post.sections) {
        if (sec && typeof sec === "object" && typeof sec.content === "string") {
          const rewritten = await rewriteString(sec.content);
          if (rewritten !== sec.content) changed = true;
          mapped.push({ ...sec, content: rewritten });
        } else {
          mapped.push(sec);
        }
      }
      nextSections = mapped;
    }
    if (changed) {
      await prisma.blogPost.update({
        where: { id: post.id },
        data: { coverUrl: nextCover, sections: nextSections },
      });
    }
  }

  // 5. MediaAsset table
  const media = await prisma.mediaAsset.findMany();
  for (const m of media) {
    if (isCloudinaryUrl(m.url)) {
      const nextUrl = await downloadToLocal(m.url);
      const conflict = await prisma.mediaAsset.findUnique({
        where: { url: nextUrl },
      });
      if (conflict && conflict.id !== m.id) {
        await prisma.mediaAsset.delete({ where: { id: m.id } });
      } else {
        await prisma.mediaAsset.update({
          where: { id: m.id },
          data: { url: nextUrl, provider: "local" },
        });
      }
    }
  }

  console.log(`✓ Completed! Downloaded & linked ${urlMap.size} unique image(s) to VPS disk.`);
}

run()
  .catch((err) => {
    console.error("Image migration error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
