import { NextResponse } from "next/server";
import {
  getActiveServices,
  getProducts,
  getPublishedBlogPosts,
} from "@/lib/data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const [services, products, posts] = await Promise.all([
    getActiveServices(),
    getProducts(),
    getPublishedBlogPosts(),
  ]);

  if (!q) {
    return NextResponse.json({
      services: services.slice(0, 4).map((s) => ({
        slug: s.slug,
        title: s.title,
        priceText: s.priceText,
        turnaround: s.turnaround,
      })),
      products: products.slice(0, 3).map((p) => ({
        slug: p.slug,
        name: p.name,
        shortSpec: p.shortSpec,
        price: p.price,
        imageUrl: p.imageUrl || "/images/laptop-office.jpg",
      })),
      posts: posts.slice(0, 2).map((b) => ({
        slug: b.slug,
        title: b.title,
        category: b.category,
      })),
    });
  }

  return NextResponse.json({
    services: services
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.skus.some((sku) => sku.name.toLowerCase().includes(q))
      )
      .slice(0, 4)
      .map((s) => ({
        slug: s.slug,
        title: s.title,
        priceText: s.priceText,
        turnaround: s.turnaround,
      })),
    products: products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortSpec.toLowerCase().includes(q) ||
          p.useCase.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        shortSpec: p.shortSpec,
        price: p.price,
        imageUrl: p.imageUrl || "/images/laptop-office.jpg",
      })),
    posts: posts
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((b) => ({
        slug: b.slug,
        title: b.title,
        category: b.category,
      })),
  });
}
