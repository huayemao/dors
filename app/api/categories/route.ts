import prisma from "@/lib/prisma";
import { revalidateCategoryChange } from "@/lib/server/cache";
import { jsonError, jsonOk } from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    const json = (await request.json()) as { name?: string; meta?: any };
    const name = json.name?.trim();
    if (!name) {
      return jsonError("分类名称不能为空", 400);
    }

    const res = await prisma.categories.create({
      data: {
        name,
        meta: json.meta,
      },
    });

    await revalidateCategoryChange(res.id);

    return jsonOk({ data: res });
  } catch (error) {
    console.error("Failed to create category:", error);
    return jsonError("创建分类失败，请稍后再试", 500);
  }
}
