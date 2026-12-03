import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { uploadImageFile } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "suamaytinhfixed");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Không tìm thấy file ảnh tải lên." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng ảnh (JPG, PNG, WebP...)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Dung lượng ảnh vượt quá 8MB." },
        { status: 400 }
      );
    }

    const result = await uploadImageFile(file, folder);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Lỗi khi tải ảnh lên máy chủ.",
      },
      { status: 500 }
    );
  }
}
