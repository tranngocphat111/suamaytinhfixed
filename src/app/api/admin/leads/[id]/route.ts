import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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
    const updated = await prisma.lead.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
        ...(body.technicianNote !== undefined
          ? { technicianNote: String(body.technicianNote) }
          : {}),
      },
    });
    revalidatePath("/admin");
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update lead error:", err);
    return NextResponse.json({ error: "Không thể cập nhật phiếu." }, { status: 500 });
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
    await prisma.lead.delete({ where: { id } });
    revalidatePath("/admin");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete lead error:", err);
    return NextResponse.json({ error: "Không thể xóa phiếu." }, { status: 500 });
  }
}
