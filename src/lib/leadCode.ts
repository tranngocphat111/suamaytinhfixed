import { prisma } from "@/lib/prisma";

export async function generateUniqueLeadCode(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `LD-${year}-`;
  const existing = await prisma.lead.findMany({
    where: { code: { startsWith: prefix } },
    select: { code: true },
  });

  let maxNum = 100;
  for (const row of existing) {
    const num = Number(row.code.slice(prefix.length));
    if (Number.isFinite(num) && num > maxNum) {
      maxNum = num;
    }
  }

  let candidate = `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
  const dup = await prisma.lead.findUnique({ where: { code: candidate } });
  if (dup) {
    candidate = `${prefix}${Date.now().toString().slice(-5)}`;
  }
  return candidate;
}
