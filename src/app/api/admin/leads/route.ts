import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const count = await prisma.lead.count();
    const code = `LD-${new Date().getFullYear()}-${String(count + 101).padStart(3, "0")}`;

    const created = await prisma.lead.create({
      data: {
        code,
        customerName: String(body.customerName || "").trim(),
        phone: String(body.phone || "").trim(),
        address: String(body.address || "Tại cửa hàng 243 Tân Sơn Nhì").trim(),
        deviceType: String(body.deviceType || "Laptop"),
        source: String(body.source || "Tiếp nhận trực tiếp tại quầy"),
        timeSlot: String(body.timeSlot || "Khách ghé trực tiếp"),
        issue: String(body.issue || "").trim(),
        status: String(body.status || "Đang sửa"),
        technicianNote: String(body.technicianNote || "").trim(),
      },
    });

    revalidatePath("/admin");
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Admin create lead error:", err);
    return NextResponse.json({ error: "Không thể tạo phiếu nhận máy." }, { status: 500 });
  }
}
