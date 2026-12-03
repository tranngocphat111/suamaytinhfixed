import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [
    totalLeads,
    newLeads,
    repairingLeads,
    serviceCount,
    serviceItemCount,
    productCount,
    blogCount,
    recentLeads,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "Mới" } }),
    prisma.lead.count({ where: { status: "Đang sửa" } }),
    prisma.service.count({ where: { active: true } }),
    prisma.serviceItem.count({ where: { active: true } }),
    prisma.product.count(),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return NextResponse.json({
    totalLeads,
    newLeads,
    repairingLeads,
    serviceCount,
    serviceItemCount,
    productCount,
    blogCount,
    recentLeads,
  });
}
