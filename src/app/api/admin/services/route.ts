import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { slugifyVi } from "@/lib/types";

export async function GET() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      items: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });
  return NextResponse.json(services);
}

export async function POST(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Thiếu tên dịch vụ." }, { status: 400 });
    }
    const slug = String(body.slug || "").trim() || slugifyVi(title);
    const count = await prisma.service.count();

    const created = await prisma.service.create({
      data: {
        slug,
        code: String(body.code || `SVC-${String(count + 1).padStart(2, "0")}`),
        title,
        shortTitle: String(body.shortTitle || title),
        category: String(body.category || "Sửa chữa"),
        featured: Boolean(body.featured ?? false),
        active: Boolean(body.active ?? true),
        priceFrom: body.priceFrom != null ? Number(body.priceFrom) : null,
        priceText: String(body.priceText || "Liên hệ"),
        turnaround: String(body.turnaround || "30 – 60 phút"),
        warranty: String(body.warranty || "Bảo hành 6 tháng"),
        summary: String(body.summary || ""),
        description: String(body.description || ""),
        imageUrl: String(body.imageUrl || "/images/workshop-repair.jpg"),
        brands: Array.isArray(body.brands) ? body.brands : [],
        commonIssues: Array.isArray(body.commonIssues) ? body.commonIssues : [],
        faqs: Array.isArray(body.faqs) ? body.faqs : [],
        sortOrder: count,
      },
      include: { items: true },
    });

    revalidateTag("services", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/dich-vu");
    revalidatePath(`/dich-vu/${created.slug}`);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create service error:", err);
    return NextResponse.json(
      { error: "Không thể tạo dịch vụ (kiểm tra trùng slug)." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json().catch(() => ({}));
    const deleteAll = Boolean(body.deleteAll);
    const ids: string[] = Array.isArray(body.ids)
      ? body.ids.filter((id: unknown): id is string => typeof id === "string" && id.trim().length > 0)
      : [];

    if (!deleteAll && ids.length === 0) {
      return NextResponse.json({ error: "Chưa chọn dịch vụ nào để xóa." }, { status: 400 });
    }

    const result = deleteAll
      ? await prisma.service.deleteMany({})
      : await prisma.service.deleteMany({ where: { id: { in: ids } } });

    revalidateTag("services", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/dich-vu");
    revalidatePath("/bao-gia");
    return NextResponse.json({ ok: true, deletedCount: result.count });
  } catch (err) {
    console.error("Bulk delete services error:", err);
    return NextResponse.json({ error: "Không thể xóa danh sách dịch vụ." }, { status: 500 });
  }
}
