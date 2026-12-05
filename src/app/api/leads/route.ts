import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { generateUniqueLeadCode } from "@/lib/leadCode";
import {
  sendCustomerBookingConfirmationEmail,
  sendLeadNotificationEmail,
} from "@/lib/mailer";
import { isValidEmail } from "@/lib/formValidation";

/** Public endpoint for customers submitting Booking / Quote forms */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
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

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Vui lòng nhập đúng địa chỉ email để nhận phiếu hẹn." },
        { status: 400 }
      );
    }

    const code = await generateUniqueLeadCode();

    const created = await prisma.lead.create({
      data: {
        code,
        customerName,
        phone,
        email,
        address: address || "Tân Phú",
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

    // Fire both shop notification & customer thank-you/ticket emails asynchronously
    Promise.allSettled([
      sendLeadNotificationEmail(created),
      sendCustomerBookingConfirmationEmail(created),
    ]).catch((e) => console.error("Async lead mail error:", e));

    return NextResponse.json({ ok: true, lead: created }, { status: 201 });
  } catch (err) {
    console.error("Create public lead error:", err);
    return NextResponse.json(
      { error: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi 0909 450 122." },
      { status: 500 }
    );
  }
}
