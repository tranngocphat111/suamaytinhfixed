import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugifyVi } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Thiếu tên sản phẩm." }, { status: 400 });
    }

    const baseSlug = String(body.slug || "").trim() || slugifyVi(name);
    const dupSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = dupSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const baseSku = String(body.sku || `FX-${Date.now().toString().slice(-4)}`).trim();
    const dupSku = await prisma.product.findUnique({ where: { sku: baseSku } });
    const sku = dupSku ? `${baseSku}-${Date.now().toString().slice(-3)}` : baseSku;

    const created = await prisma.product.create({
      data: {
        slug,
        sku,
        name,
        brand: String(body.brand || "Dell"),
        productType: String(body.productType || "Laptop"),
        useCase: String(body.useCase || "Văn phòng"),
        price: Number(body.price || 0),
        oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
        condition: String(body.condition || "Like New 99%"),
        warranty: String(body.warranty || "12 tháng tại Fixed"),
        shortSpec: String(body.shortSpec || ""),
        featured: Boolean(body.featured ?? false),
        inStock: Boolean(body.inStock ?? true),
        imageUrl: String(body.imageUrl || "/images/laptop-office.jpg"),
        gallery: Array.isArray(body.gallery) ? body.gallery : [],
        specs: body.specs && typeof body.specs === "object" ? body.specs : {},
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
      },
    });

    revalidateTag("products", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${created.slug}`);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Không thể tạo sản phẩm." }, { status: 500 });
  }
}
