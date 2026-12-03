import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  }
  return NextResponse.json(post);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.blogPost.update({
      where: { id },
      data: {
        ...(body.slug !== undefined ? { slug: String(body.slug) } : {}),
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.date !== undefined ? { date: String(body.date) } : {}),
        ...(body.readTime !== undefined ? { readTime: String(body.readTime) } : {}),
        ...(body.author !== undefined ? { author: String(body.author) } : {}),
        ...(body.excerpt !== undefined ? { excerpt: String(body.excerpt) } : {}),
        ...(body.coverUrl !== undefined ? { coverUrl: String(body.coverUrl) } : {}),
        ...(body.sections !== undefined ? { sections: body.sections } : {}),
        ...(body.metaTitle !== undefined ? { metaTitle: String(body.metaTitle) } : {}),
        ...(body.metaDescription !== undefined
          ? { metaDescription: String(body.metaDescription) }
          : {}),
        ...(body.keywords !== undefined ? { keywords: String(body.keywords) } : {}),
        ...(body.published !== undefined ? { published: Boolean(body.published) } : {}),
      },
    });

    revalidateTag("blog", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${updated.slug}`);
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Update blog post error:", err);
    return NextResponse.json({ error: "Không thể cập nhật bài viết." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.blogPost.delete({ where: { id } });
    revalidateTag("blog", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/blog");
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete blog post error:", err);
    return NextResponse.json({ error: "Không thể xóa bài viết." }, { status: 500 });
  }
}
