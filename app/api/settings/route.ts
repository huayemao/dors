import prisma from "@/lib/prisma";
import { revalidateSettingChange } from "@/lib/server/cache";
import { jsonError, jsonOk } from "@/lib/server/http";

export async function POST(request: Request) {
  let key: string | null = null;
  let value: any = null;

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const body = await request.json();
      key = body.key;
      value = body.value;
    } catch {
      return jsonError("Invalid JSON", 400);
    }
  } else {
    const formData = await request.formData();
    key = formData.get("key") as string;
    value = formData.getAll("value") as string[];
  }

  if (!key || value === undefined || value === null) {
    return jsonError("缺少必要的设置参数", 400);
  }

  try {
    const res = await prisma.settings.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
    await revalidateSettingChange(key);
    return jsonOk(res);
  } catch (error) {
    console.error("Failed to save settings:", error);
    return jsonError("Internal Server Error", 500);
  }
}
