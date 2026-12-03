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
    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.shortTitle !== undefined ? { shortTitle: String(body.shortTitle) } : {}),
        ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
        ...(body.code !== undefined ? { code: String(body.code) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
        ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
        ...(body.priceText !== undefined ? { priceText: String(body.priceText) } : {}),
        ...(body.turnaround !== undefined ? { turnaround: String(body.turnaround) } : {}),
        ...(body.warranty !== undefined ? { warranty: String(body.warranty) } : {}),
        ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
        ...(body.description !== undefined ? { description: String(body.description) } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
        ...(body.brands !== undefined ? { brands: body.brands } : {}),
        ...(body.commonIssues !== undefined ? { commonIssues: body.commonIssues } : {}),
        ...(body.faqs !== undefined ? { faqs: body.faqs } : {}),
      },
      include: { items: true },
    });

    revalidateTag("services", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/dich-vu");
    revalidatePath(`/dich-vu/${updated.slug}`);
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update service error:", err);
    return NextResponse.json({ error: "Không thể cập nhật dịch vụ." }, { status: 500 });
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
    await prisma.service.delete({ where: { id } });
    revalidateTag("services", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/dich-vu");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete service error:", err);
    return NextResponse.json({ error: "Không thể xóa dịch vụ." }, { status: 500 });
  }
}
