import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { generateUniqueLeadCode } from "@/lib/leadCode";
import { sendCustomerBookingConfirmationEmail } from "@/lib/mailer";
import { isValidEmail } from "@/lib/formValidation";

export async function GET() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const code = await generateUniqueLeadCode();

    const email = String(body.email || "").trim().toLowerCase();

    const created = await prisma.lead.create({
      data: {
        code,
        customerName: String(body.customerName || "").trim(),
        phone: String(body.phone || "").trim(),
        email: isValidEmail(email) ? email : "",
        address: String(body.address || "Tại cửa hàng 243 Tân Sơn Nhì").trim(),
        deviceType: String(body.deviceType || "Laptop"),
        source: String(body.source || "Tiếp nhận trực tiếp tại quầy"),
        timeSlot: String(body.timeSlot || "Khách ghé trực tiếp"),
        issue: String(body.issue || "").trim(),
        status: String(body.status || "Đang sửa"),
        technicianNote: String(body.technicianNote || "").trim(),
      },
    });

    if (created.email) {
      sendCustomerBookingConfirmationEmail(created).catch((e) =>
        console.error("Async walk-in customer mail error:", e)
      );
    }

    revalidatePath("/admin");
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Admin create lead error:", err);
    return NextResponse.json({ error: "Không thể tạo phiếu nhận máy." }, { status: 500 });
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
      return NextResponse.json({ error: "Chưa chọn mục nào để xóa." }, { status: 400 });
    }

    const result = deleteAll
      ? await prisma.lead.deleteMany({})
      : await prisma.lead.deleteMany({ where: { id: { in: ids } } });

    revalidatePath("/admin");
    return NextResponse.json({ ok: true, deletedCount: result.count });
  } catch (err) {
    console.error("Bulk delete leads error:", err);
    return NextResponse.json({ error: "Không thể xóa danh sách phiếu." }, { status: 500 });
  }
}
