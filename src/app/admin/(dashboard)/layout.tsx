import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      user={{
        name: session.name,
        email: session.email,
        role: session.role === "ADMIN" ? "ADMIN" : "EDITOR",
      }}
    >
      {children}
    </AdminShell>
  );
}
