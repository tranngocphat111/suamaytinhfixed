import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
        ...(body.sku !== undefined ? { sku: String(body.sku) } : {}),
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.brand !== undefined ? { brand: String(body.brand) } : {}),
        ...(body.productType !== undefined ? { productType: String(body.productType) } : {}),
        ...(body.useCase !== undefined ? { useCase: String(body.useCase) } : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.oldPrice !== undefined
          ? { oldPrice: body.oldPrice ? Number(body.oldPrice) : null }
          : {}),
        ...(body.condition !== undefined ? { condition: String(body.condition) } : {}),
        ...(body.warranty !== undefined ? { warranty: String(body.warranty) } : {}),
        ...(body.shortSpec !== undefined ? { shortSpec: String(body.shortSpec) } : {}),
        ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
        ...(body.inStock !== undefined ? { inStock: Boolean(body.inStock) } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
        ...(body.gallery !== undefined ? { gallery: body.gallery } : {}),
        ...(body.specs !== undefined ? { specs: body.specs } : {}),
        ...(body.highlights !== undefined ? { highlights: body.highlights } : {}),
      },
    });

    revalidateTag("products", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/san-pham");
    revalidatePath(`/san-pham/${updated.slug}`);
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Không thể cập nhật sản phẩm." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    revalidateTag("products", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/san-pham");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete product error:", err);
    return NextResponse.json({ error: "Không thể xóa sản phẩm." }, { status: 500 });
  }
}
