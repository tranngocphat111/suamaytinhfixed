import React from "react";
import { BlogEditorPage } from "@/components/admin/BlogEditorPage";

export default async function AdminEditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogEditorPage postId={id} />;
}
