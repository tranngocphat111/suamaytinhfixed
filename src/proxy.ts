import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function isEditorAllowedPage(pathname: string): boolean {
  return pathname === "/admin/blog" || pathname.startsWith("/admin/blog/");
}

function isEditorAllowedApi(pathname: string): boolean {
  return (
    pathname === "/api/admin/blog" ||
    pathname.startsWith("/api/admin/blog/") ||
    pathname === "/api/admin/upload" ||
    pathname === "/api/admin/media"
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page and auth endpoints
  if (pathname === "/admin/login" || pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Protect /admin/* pages
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // EDITOR can only access Blog pages — redirect everything else straight to /admin/blog
    if (session.role !== "ADMIN" && !isEditorAllowedPage(pathname)) {
      return NextResponse.redirect(new URL("/admin/blog", request.url));
    }

    return NextResponse.next();
  }

  // Protect /api/admin/* endpoints
  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return NextResponse.json(
        { error: "Chưa đăng nhập quản trị viên." },
        { status: 401 }
      );
    }

    if (session.role !== "ADMIN" && !isEditorAllowedApi(pathname)) {
      return NextResponse.json(
        { error: "Tài khoản người đăng bài không có quyền thực hiện thao tác này." },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
