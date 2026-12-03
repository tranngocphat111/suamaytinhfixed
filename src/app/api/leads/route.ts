import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

/** Public endpoint for customers submitting Booking / Quote forms */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const deviceType = String(body.deviceType || "Laptop").trim();
    const timeSlot = String(body.timeSlot || "Sáng (8h-12h)").trim();
    const source = String(body.source || "Website").trim();
    const issue = String(body.issue || "").trim();

    if (!customerName || !phone) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ họ tên và số điện thoại." },
        { status: 400 }
      );
    }

    const count = await prisma.lead.count();
    const code = `LD-${new Date().getFullYear()}-${String(count + 101).padStart(3, "0")}`;

    const created = await prisma.lead.create({
      data: {
        code,
        customerName,
        phone,
        address: address || "Chưa cung cấp",
        deviceType,
        timeSlot,
        source,
        issue: issue || "Yêu cầu tư vấn kiểm tra máy",
        status: "Mới",
        technicianNote: "",
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/leads");

    return NextResponse.json({ ok: true, lead: created }, { status: 201 });
  } catch (err) {
    console.error("Create public lead error:", err);
    return NextResponse.json(
      { error: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi 0909 450 122." },
      { status: 500 }
    );
  }
}
