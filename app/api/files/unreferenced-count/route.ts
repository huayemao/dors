import prisma from "@/lib/prisma";
import { getReferencedFileNames } from "@/lib/server/files/references";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [totalCount, refFileNames] = await Promise.all([
      prisma.file.count(),
      getReferencedFileNames(),
    ]);

    const refArr = Array.from(refFileNames);
    const referencedInDbCount =
      refArr.length > 0
        ? await prisma.file.count({
            where: { name: { in: refArr } },
          })
        : 0;

    return NextResponse.json({
      unreferencedCount: Math.max(0, totalCount - referencedInDbCount),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "统计未引用文件失败" },
      { status: 500 }
    );
  }
}
