import prisma from "@/lib/prisma";
import { revalidateCategoryChange } from "@/lib/server/cache";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/server/http";

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const id = parsePositiveInt(params.id);
    if (!id) {
      return jsonError("无效的分类 ID", 400);
    }

    const json = (await request.json()) as {
      name?: string;
      meta?: any;
    };

    const name = json.name?.trim();
    if (!name) {
      return jsonError("分类名称不能为空", 400);
    }

    const res = await prisma.categories.update({
      data: {
        name,
        meta: json.meta,
      },
      where: { id },
    });

    await revalidateCategoryChange(id);

    return jsonOk({ data: res });
  } catch (error) {
    console.error("Failed to update category:", error);
    return jsonError("更新分类失败，请稍后再试", 500);
  }
}

export async function DELETE(
  _request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const id = parsePositiveInt(params.id);
    if (!id) {
      return jsonError("无效的分类 ID", 400);
    }

    await prisma.$transaction([
      prisma.posts_category_links.deleteMany({
        where: { category_id: id },
      }),
      prisma.categories.delete({
        where: { id },
      }),
    ]);

    await revalidateCategoryChange(id);

    return jsonOk({ success: true });
  } catch (error) {
    console.error("Failed to delete category:", error);
    return jsonError("删除分类失败，请稍后再试", 500);
  }
}
