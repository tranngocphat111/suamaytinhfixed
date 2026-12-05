import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import type { PriceRow } from "@/lib/types";

function sanitizeRows(raw: unknown): PriceRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((r) => {
      if (!r || typeof r !== "object") return null;
      const item = r as Record<string, unknown>;
      const service = String(item.service || "").trim();
      const price = String(item.price || "").trim();
      if (!service) return null;
      return {
        service,
        time: String(item.time || "30 phút").trim(),
        warranty: String(item.warranty || "Bảo hành 6 tháng").trim(),
        price: price || "Liên hệ",
      };
    })
    .filter((r): r is PriceRow => Boolean(r));
}

export async function GET() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const groups = await prisma.pricingGroup.findMany({
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
  });
  return NextResponse.json(groups);
}

export async function POST(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên nhóm bảng giá." },
        { status: 400 }
      );
    }

    const existingAll = await prisma.pricingGroup.findMany({
      select: { code: true, sortOrder: true },
      orderBy: { sortOrder: "desc" },
    });
    const nextSort =
      existingAll.length > 0 ? (existingAll[0].sortOrder ?? existingAll.length) + 1 : 0;

    let code = String(body.code || "").trim();
    if (!code) {
      let num = existingAll.length + 1;
      const usedCodes = new Set(existingAll.map((g) => g.code));
      while (usedCodes.has(String(num).padStart(2, "0"))) {
        num += 1;
      }
      code = String(num).padStart(2, "0");
    }

    const dup = await prisma.pricingGroup.findUnique({ where: { code } });
    if (dup) {
      return NextResponse.json(
        { error: `Mã nhóm "${code}" đã tồn tại. Vui lòng chọn mã khác.` },
        { status: 409 }
      );
    }

    const rows = sanitizeRows(body.rows);
    const created = await prisma.pricingGroup.create({
      data: {
        code,
        title,
        rows: rows as unknown as object,
        sortOrder:
          typeof body.sortOrder === "number" ? body.sortOrder : nextSort,
      },
    });

    revalidateTag("pricing", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/bao-gia");
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create pricing group error:", err);
    return NextResponse.json(
      { error: "Không thể tạo nhóm bảng giá mới." },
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
      ? body.ids.filter(
          (id: unknown): id is string =>
            typeof id === "string" && id.trim().length > 0
        )
      : [];

    if (!deleteAll && ids.length === 0) {
      return NextResponse.json(
        { error: "Chưa chọn nhóm bảng giá nào để xóa." },
        { status: 400 }
      );
    }

    const result = deleteAll
      ? await prisma.pricingGroup.deleteMany({})
      : await prisma.pricingGroup.deleteMany({ where: { id: { in: ids } } });

    revalidateTag("pricing", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/bao-gia");
    return NextResponse.json({ ok: true, deletedCount: result.count });
  } catch (err) {
    console.error("Bulk delete pricing groups error:", err);
    return NextResponse.json(
      { error: "Không thể xóa danh sách nhóm bảng giá." },
      { status: 500 }
    );
  }
}
