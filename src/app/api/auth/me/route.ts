import { NextResponse } from "next/server";
import { createSessionToken, getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const token = await createSessionToken({
    userId: session.userId,
    email: session.email,
    name: session.name,
    role: session.role,
  });
  return NextResponse.json({
    authenticated: true,
    token,
    user: {
      id: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
    },
  });
}
