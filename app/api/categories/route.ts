import prisma from "@/lib/prisma";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const json = (await request.json()) as { name?: string; meta?: any };
  if (!json.name || !json.name.trim()) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const res = await prisma.categories.create({
    data: {
      name: json.name.trim(),
      meta: json.meta,
    },
  });

  revalidateTag("cats", "max");
  revalidatePath("/");
  revalidatePath("/admin/categories");

  return NextResponse.json({ data: res });
}
