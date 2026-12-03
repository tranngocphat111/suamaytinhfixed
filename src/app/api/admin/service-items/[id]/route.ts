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
    const updated = await prisma.serviceItem.update({
      where: { id },
      data: {
        ...(body.serviceId !== undefined ? { serviceId: String(body.serviceId) } : {}),
        ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.brand !== undefined ? { brand: String(body.brand) } : {}),
        ...(body.subType !== undefined ? { subType: String(body.subType) } : {}),
        ...(body.price !== undefined
          ? { price: body.price != null ? Number(body.price) : null }
          : {}),
        ...(body.priceLabel !== undefined ? { priceLabel: String(body.priceLabel) } : {}),
        ...(body.turnaround !== undefined ? { turnaround: String(body.turnaround) } : {}),
        ...(body.warranty !== undefined ? { warranty: String(body.warranty) } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
        ...(body.description !== undefined ? { description: String(body.description) } : {}),
        ...(body.specs !== undefined ? { specs: body.specs } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      },
      include: {
        service: { select: { id: true, slug: true, title: true, shortTitle: true } },
      },
    });

    revalidateTag("services", { expire: 0 });
    revalidatePath("/dich-vu");
    revalidatePath(`/dich-vu/${updated.service.slug}`);
    revalidatePath(`/dich-vu/${updated.slug}`);
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update service item error:", err);
    return NextResponse.json({ error: "Không thể cập nhật gói con." }, { status: 500 });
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
    await prisma.serviceItem.delete({ where: { id } });
    revalidateTag("services", { expire: 0 });
    revalidatePath("/dich-vu");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete service item error:", err);
    return NextResponse.json({ error: "Không thể xóa gói con." }, { status: 500 });
  }
}
