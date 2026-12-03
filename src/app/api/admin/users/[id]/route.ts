import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  try {
    const body = await request.json();

    if (id === session.userId) {
      if (body.active === false) {
        return NextResponse.json(
          { error: "Không thể tự khóa tài khoản đang đăng nhập." },
          { status: 400 }
        );
      }
      if (body.role && body.role !== "ADMIN") {
        return NextResponse.json(
          { error: "Không thể tự hạ quyền tài khoản Admin đang đăng nhập." },
          { status: 400 }
        );
      }
    }

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.email !== undefined)
      data.email = String(body.email).trim().toLowerCase();
    if (body.role !== undefined)
      data.role = body.role === "ADMIN" ? "ADMIN" : "EDITOR";
    if (body.active !== undefined) data.active = Boolean(body.active);
    if (typeof body.password === "string" && body.password.trim().length > 0) {
      if (body.password.trim().length < 6) {
        return NextResponse.json(
          { error: "Mật khẩu mới phải có ít nhất 6 ký tự." },
          { status: 400 }
        );
      }
      data.passwordHash = await bcrypt.hash(body.password.trim(), 10);
    }

    const updated = await prisma.adminUser.update({
      where: { id },
      data,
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

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update user error:", err);
    return NextResponse.json(
      { error: "Không thể cập nhật tài khoản." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRole();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  if (id === session.userId) {
    return NextResponse.json(
      { error: "Không thể tự xóa tài khoản đang đăng nhập." },
      { status: 400 }
    );
  }

  try {
    const target = await prisma.adminUser.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json(
        { error: "Không tìm thấy tài khoản." },
        { status: 404 }
      );
    }

    if (target.role === "ADMIN") {
      const adminCount = await prisma.adminUser.count({
        where: { role: "ADMIN", active: true },
      });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "Phải giữ lại ít nhất 1 tài khoản Admin đang hoạt động." },
          { status: 400 }
        );
      }
    }

    await prisma.adminUser.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete user error:", err);
    return NextResponse.json(
      { error: "Không thể xóa tài khoản." },
      { status: 500 }
    );
  }
}
