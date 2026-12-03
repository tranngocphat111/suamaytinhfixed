import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { uploadImageFile } from "@/lib/storage";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Không tìm thấy file ảnh tải lên." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng ảnh (JPG, PNG, WebP, GIF)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Kích thước ảnh tối đa là 8MB." },
        { status: 400 }
      );
    }

    const result = await uploadImageFile(file);

    // Record in MediaAsset library so admins can reuse uploaded photos anywhere
    try {
      await prisma.mediaAsset.upsert({
        where: { url: result.url },
        update: {},
        create: {
          label: file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "Ảnh tải lên",
          url: result.url,
          provider: result.provider,
        },
      });
      revalidateTag("media", { expire: 0 });
    } catch {
      // non-fatal
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Tải ảnh lên thất bại. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
