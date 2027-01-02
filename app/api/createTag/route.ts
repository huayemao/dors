import prisma from "@/lib/prisma";
import { revalidateTagChange } from "@/lib/server/cache";
import {
  jsonError,
  parsePositiveInt,
  redirectSeeOther,
} from "@/lib/server/http";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const rawName = formData.get("name");
    const rawId = formData.get("id");
    const name = typeof rawName === "string" ? rawName.trim() : "";

    if (!name) {
      return jsonError("标签名称不能为空", 400);
    }

    const parsedId =
      typeof rawId === "string" ? parsePositiveInt(rawId) : null;

    let targetId: number;
    if (parsedId) {
      const updated = await prisma.tags.update({
        where: { id: parsedId },
        data: { name },
      });
      targetId = updated.id;
    } else {
      const created = await prisma.tags.create({
        data: { name },
      });
      targetId = created.id;
    }

    await revalidateTagChange(targetId);

    return redirectSeeOther(request, `/admin/tags?id=${targetId}`);
  } catch (error) {
    console.error("Failed to save tag:", error);
    return jsonError("保存标签失败，请稍后再试", 500);
  }
}
