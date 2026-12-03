import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
      },
    });

    revalidateTag("settings", { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Không thể lưu cài đặt." }, { status: 500 });
  }
}
