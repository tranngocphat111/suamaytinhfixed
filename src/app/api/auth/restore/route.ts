import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getCookieOptions,
  verifySessionToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = typeof body.token === "string" ? body.token.trim() : "";

    const payload = await verifySessionToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Phiên đăng nhập không hợp lệ." },
        { status: 401 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { id: payload.userId },
    });

    if (!user || !user.active) {
      return NextResponse.json(
        { error: "Tài khoản không tồn tại hoặc đã bị khóa." },
        { status: 401 }
      );
    }

    const normalizedRole = user.role === "ADMIN" ? "ADMIN" : "EDITOR";
    const freshToken = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: normalizedRole,
    });

    const res = NextResponse.json({
      ok: true,
      token: freshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    res.cookies.set(ADMIN_COOKIE_NAME, freshToken, getCookieOptions(request));
    return res;
  } catch (err) {
    console.error("Restore session error:", err);
    return NextResponse.json(
      { error: "Không thể khôi phục phiên đăng nhập." },
      { status: 500 }
    );
  }
}
