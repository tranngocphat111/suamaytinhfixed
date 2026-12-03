import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugifyVi } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [items, services] = await Promise.all([
    prisma.serviceItem.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        service: { select: { id: true, slug: true, title: true, shortTitle: true } },
      },
    }),
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, title: true, shortTitle: true, imageUrl: true },
    }),
  ]);

  return NextResponse.json({ items, services });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const serviceId = String(body.serviceId || "").trim();
    if (!name || !serviceId) {
      return NextResponse.json(
        { error: "Thiếu tên gói con hoặc dịch vụ cha." },
        { status: 400 }
      );
    }

    const baseSlug = String(body.slug || "").trim() || slugifyVi(name);
    const existing = await prisma.serviceItem.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.serviceItem.create({
      data: {
        slug,
        serviceId,
        name,
        brand: String(body.brand || "Dell"),
        subType: String(body.subType || "Phổ thông"),
        price: body.price != null ? Number(body.price) : null,
        priceLabel: String(body.priceLabel || "Liên hệ"),
        turnaround: String(body.turnaround || "30 phút"),
        warranty: String(body.warranty || "6 tháng"),
        imageUrl: String(body.imageUrl || "/images/workshop-repair.jpg"),
        description: String(body.description || ""),
        specs: Array.isArray(body.specs) ? body.specs : [],
        active: Boolean(body.active ?? true),
      },
      include: {
        service: { select: { id: true, slug: true, title: true, shortTitle: true } },
      },
    });

    revalidateTag("services", { expire: 0 });
    revalidatePath("/dich-vu");
    revalidatePath(`/dich-vu/${created.service.slug}`);
    revalidatePath(`/dich-vu/${created.slug}`);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create service item error:", err);
    return NextResponse.json(
      { error: "Không thể tạo gói dịch vụ con." },
      { status: 500 }
    );
  }
}
