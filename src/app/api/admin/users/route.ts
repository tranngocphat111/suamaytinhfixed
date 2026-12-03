import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const users = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      active: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json({ users, currentUserId: session.userId });
}

export async function POST(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const password = String(body.password || "");
    const role = body.role === "ADMIN" ? "ADMIN" : "EDITOR";

    if (!email || !name) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ họ tên và email." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu phải có ít nhất 6 ký tự." },
        { status: 400 }
      );
    }

    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { error: "Email này đã tồn tại trong hệ thống." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.adminUser.create({
      data: {
        email,
        name,
        passwordHash,
        role,
        active: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Không thể tạo tài khoản mới." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json().catch(() => ({}));
    const deleteAll = Boolean(body.deleteAll);
    const rawIds: string[] = Array.isArray(body.ids)
      ? body.ids.filter((id: unknown): id is string => typeof id === "string" && id.trim().length > 0)
      : [];

    // Always protect the currently logged-in Admin account
    const safeIds = rawIds.filter((id) => id !== session.userId);

    if (!deleteAll && safeIds.length === 0) {
      return NextResponse.json(
        { error: "Chưa chọn tài khoản hợp lệ nào để xóa (không thể tự xóa tài khoản đang đăng nhập)." },
        { status: 400 }
      );
    }

    const result = deleteAll
      ? await prisma.adminUser.deleteMany({
          where: { id: { not: session.userId } },
        })
      : await prisma.adminUser.deleteMany({
          where: { id: { in: safeIds } },
        });

    return NextResponse.json({ ok: true, deletedCount: result.count });
  } catch (err) {
    console.error("Bulk delete users error:", err);
    return NextResponse.json(
      { error: "Không thể xóa danh sách tài khoản." },
      { status: 500 }
    );
  }
}
