import prisma from "@/lib/prisma";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const rawName = formData.get("name");
  const rawId = formData.get("id");
  const name = typeof rawName === "string" ? rawName.trim() : "";

  if (!name) {
    return new NextResponse(null, { status: 400 });
  }

  const parsedId =
    typeof rawId === "string" && rawId.trim() ? Number(rawId.trim()) : NaN;

  let targetId: number;
  if (Number.isInteger(parsedId) && parsedId > 0) {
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

  revalidatePath("/admin/tags");
  revalidatePath(`/tags/${targetId}`);
  revalidateTag("tags", "max");

  const origin = request.headers.get("Origin");
  const path = new URL(`/admin/tags?id=${targetId}`, origin || request.url);

  return NextResponse.redirect(path, 303);
}
