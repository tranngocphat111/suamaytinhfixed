import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const settings = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });
  if (!settings) return NextResponse.json(null);

  return NextResponse.json({
    ...settings,
    hasSmtpPass: Boolean(settings.smtpPass && settings.smtpPass.length > 0),
    smtpPass: "", // Never expose stored SMTP secret to browser
  });
}

export async function PATCH(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const updated = await prisma.siteSetting.update({
      where: { id: "default" },
      data: {
        ...(body.fullName !== undefined ? { fullName: String(body.fullName) } : {}),
        ...(body.tagline !== undefined ? { tagline: String(body.tagline) } : {}),
        ...(body.hotlineDisplay !== undefined
          ? {
              hotlineDisplay: String(body.hotlineDisplay),
              hotlineRaw: String(body.hotlineDisplay).replace(/\D+/g, ""),
            }
          : {}),
        ...(body.zaloUrl !== undefined ? { zaloUrl: String(body.zaloUrl) } : {}),
        ...(body.email !== undefined ? { email: String(body.email) } : {}),
        ...(body.facebookUrl !== undefined ? { facebookUrl: String(body.facebookUrl) } : {}),
        ...(body.mapsUrl !== undefined ? { mapsUrl: String(body.mapsUrl) } : {}),
        ...(body.address !== undefined ? { address: String(body.address) } : {}),
        ...(body.hoursWeekday !== undefined ? { hoursWeekday: String(body.hoursWeekday) } : {}),
        ...(body.hoursWeekend !== undefined ? { hoursWeekend: String(body.hoursWeekend) } : {}),
        ...(body.notifyEnabled !== undefined
          ? { notifyEnabled: Boolean(body.notifyEnabled) }
          : {}),
        ...(body.notifyEmail !== undefined
          ? { notifyEmail: String(body.notifyEmail).trim() }
          : {}),
        ...(body.smtpHost !== undefined
          ? { smtpHost: String(body.smtpHost).trim() || "smtp.gmail.com" }
          : {}),
        ...(body.smtpPort !== undefined
          ? { smtpPort: Number(body.smtpPort) || 465 }
          : {}),
        ...(body.smtpUser !== undefined
          ? { smtpUser: String(body.smtpUser).trim() }
          : {}),
        ...(typeof body.smtpPass === "string" && body.smtpPass.trim().length > 0
          ? { smtpPass: body.smtpPass.trim() }
          : {}),
      },
    });

    revalidateTag("settings", { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({
      ...updated,
      hasSmtpPass: Boolean(updated.smtpPass && updated.smtpPass.length > 0),
      smtpPass: "",
    });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { error: "Không thể lưu cài đặt." },
      { status: 500 }
    );
  }
}
