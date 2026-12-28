import prisma from "@/lib/prisma";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "无效的分类 ID" }, { status: 400 });
  }

  const json = (await request.json()) as {
    name?: string;
    meta?: any;
  };

  if (!json.name || !json.name.trim()) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const res = await prisma.categories.update({
    data: {
      name: json.name.trim(),
      meta: json.meta,
    },
    where: { id },
  });

  revalidateTag("cats", "max");
  revalidatePath("/");
  revalidatePath("/admin/categories");
  revalidatePath(`/categories/${id}`);

  return NextResponse.json({ data: res });
}

export async function DELETE(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "无效的分类 ID" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.posts_category_links.deleteMany({
      where: { category_id: id },
    }),
    prisma.categories.delete({
      where: { id },
    }),
  ]);

  revalidateTag("cats", "max");
  revalidatePath("/");
  revalidatePath("/admin/categories");

  return NextResponse.json({ success: true });
}
