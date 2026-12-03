import { NextResponse } from "next/server";
import { requireAdminRole } from "@/lib/auth";
import { sendTestNotificationEmail } from "@/lib/mailer";

export async function POST() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const result = await sendTestNotificationEmail();
    return NextResponse.json({
      ok: true,
      message: `Đã gửi email kiểm tra tới ${result.to}. Vui lòng kiểm tra hộp thư (kể cả mục Spam).`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gửi email thất bại. Kiểm tra lại cấu hình SMTP.",
      },
      { status: 400 }
    );
  }
}
