import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugifyVi } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const posts = await prisma.blogPost.findMany({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Thiếu tiêu đề bài viết." }, { status: 400 });
    }

    const baseSlug = String(body.slug || "").trim() || slugifyVi(title);
    const dup = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const slug = dup ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.blogPost.create({
      data: {
        slug,
        title,
        category: String(body.category || "Mẹo dùng máy"),
        date: String(body.date || new Date().toISOString().slice(0, 10)),
        readTime: String(body.readTime || "4 phút đọc"),
        author: String(body.author || "Kỹ thuật viên Fixed"),
        excerpt: String(body.excerpt || ""),
        coverUrl: String(body.coverUrl || "/images/workshop-repair.jpg"),
        sections: Array.isArray(body.sections) ? body.sections : [],
        metaTitle: String(body.metaTitle || title),
        metaDescription: String(body.metaDescription || body.excerpt || ""),
        keywords: String(body.keywords || ""),
        published: Boolean(body.published ?? true),
      },
    });

    revalidateTag("blog", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${created.slug}`);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Create blog post error:", err);
    return NextResponse.json({ error: "Không thể tạo bài viết." }, { status: 500 });
  }
}
