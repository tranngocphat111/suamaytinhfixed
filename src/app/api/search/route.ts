import { NextResponse } from "next/server";
import {
  getActiveServices,
  getProducts,
  getPublishedBlogPosts,
} from "@/lib/data";
import { getSkuSlug } from "@/lib/types";
import { normalizeVi } from "@/lib/seo";

function matchesQuery(haystack: string, tokens: string[]): boolean {
  const norm = normalizeVi(haystack);
  return tokens.every((t) => norm.includes(t));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQ = (searchParams.get("q") || "").trim();
  const normQ = normalizeVi(rawQ);
  const tokens = normQ ? normQ.split(" ").filter(Boolean) : [];

  const [services, products, posts] = await Promise.all([
    getActiveServices(),
    getProducts(),
    getPublishedBlogPosts(),
  ]);

  const allSkus = services.flatMap((s) =>
    s.skus.map((sku) => ({
      slug: getSkuSlug(sku),
      name: sku.name,
      parentTitle: s.shortTitle || s.title,
      brand: sku.brand,
      subType: sku.subType,
      priceLabel: sku.priceLabel,
      turnaround: sku.turnaround,
      searchText: `${sku.name} ${sku.brand} ${sku.subType} ${s.title} ${s.shortTitle} ${s.category}`,
    }))
  );

  if (tokens.length === 0) {
    return NextResponse.json({
      services: services.slice(0, 4).map((s) => ({
        slug: s.slug,
        title: s.title,
        priceText: s.priceText,
        turnaround: s.turnaround,
      })),
      skus: allSkus.slice(0, 4).map((k) => ({
        slug: k.slug,
        name: k.name,
        parentTitle: k.parentTitle,
        priceLabel: k.priceLabel,
        turnaround: k.turnaround,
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
      .filter((s) =>
        matchesQuery(
          `${s.title} ${s.shortTitle} ${s.summary} ${s.category} ${s.brands.join(" ")}`,
          tokens
        )
      )
      .slice(0, 4)
      .map((s) => ({
        slug: s.slug,
        title: s.title,
        priceText: s.priceText,
        turnaround: s.turnaround,
      })),
    skus: allSkus
      .filter((k) => matchesQuery(k.searchText, tokens))
      .slice(0, 6)
      .map((k) => ({
        slug: k.slug,
        name: k.name,
        parentTitle: k.parentTitle,
        priceLabel: k.priceLabel,
        turnaround: k.turnaround,
      })),
    products: products
      .filter((p) =>
        matchesQuery(
          `${p.name} ${p.brand} ${p.shortSpec} ${p.useCase} ${p.sku}`,
          tokens
        )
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
      .filter((b) =>
        matchesQuery(`${b.title} ${b.excerpt} ${b.category}`, tokens)
      )
      .slice(0, 3)
      .map((b) => ({
        slug: b.slug,
        title: b.title,
        category: b.category,
      })),
  });
}
