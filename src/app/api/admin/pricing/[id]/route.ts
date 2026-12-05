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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.code !== undefined) {
      const code = String(body.code).trim();
      if (!code) {
        return NextResponse.json(
          { error: "Mã nhóm không được để trống." },
          { status: 400 }
        );
      }
      const dup = await prisma.pricingGroup.findFirst({
        where: { code, id: { not: id } },
      });
      if (dup) {
        return NextResponse.json(
          { error: `Mã nhóm "${code}" đã được sử dụng.` },
          { status: 409 }
        );
      }
      data.code = code;
    }

    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) {
        return NextResponse.json(
          { error: "Tên nhóm bảng giá không được để trống." },
          { status: 400 }
        );
      }
      data.title = title;
    }

    if (body.rows !== undefined) {
      data.rows = sanitizeRows(body.rows);
    }

    if (typeof body.sortOrder === "number") {
      data.sortOrder = body.sortOrder;
    }

    const updated = await prisma.pricingGroup.update({
      where: { id },
      data,
    });

    revalidateTag("pricing", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/bao-gia");
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update pricing group error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật nhóm bảng giá." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await context.params;
  try {
    await prisma.pricingGroup.delete({ where: { id } });
    revalidateTag("pricing", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/bao-gia");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete pricing group error:", err);
    return NextResponse.json(
      { error: "Không thể xóa nhóm bảng giá." },
      { status: 500 }
    );
  }
}
