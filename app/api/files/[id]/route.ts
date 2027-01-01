import prisma from "@/lib/prisma";
import mime from "mime";
import { getStorageManager } from "@/lib/storage/manager";
import { revalidateTag } from "next/cache";

export const revalidate = 7200;

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const url = new URL(request.url);
  const isThumbnail = url.searchParams.get('thumbnail') === 'true';
  
  try {
    const file = await prisma.file.findFirst({
      where: {
        name: decodeURIComponent(params.id),
      },
      select: {
        id: true,
        name: true,
        size: true,
        mimeType: true,
        provider: true,
      },
    });

    if (!file) {
      return new Response(null, {
        status: 404,
      });
    }

    const mimeType = file.mimeType || mime.getType(file?.name || "") || "application/octet-stream";
    const storageManager = getStorageManager();

    // 使用 getFileStream 方法获取文件流，支持缩略图
    const fileStream = await storageManager.getFileStream(file.name, file.provider as any, isThumbnail);
    if (!fileStream) {
      return new Response(null, {
        status: 404,
      });
    }

    const headers: Record<string, string> = {
      "accept-ranges": "bytes",
      "Access-Control-Allow-Origin": "*",
      "Content-Type": mimeType,
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=604800, stale-while-revalidate=2592000",
    };

    if (!isThumbnail && file.size) {
      headers["content-length"] = String(file.size);
    }

    return new Response(fileStream, {
      headers,
    });
  } catch (error: any) {
    return new Response(`error: ${error.message}`, {
      status: 400,
    });
  }
}

function serializeFileRecord<T extends { size?: bigint | null }>(record: T) {
  return {
    ...record,
    size:
      record.size !== null && record.size !== undefined
        ? record.size.toString()
        : null,
  };
}

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const fileId = parseInt(params.id, 10);
    if (isNaN(fileId)) {
      return Response.json({ error: "无效的文件ID" }, { status: 400 });
    }

    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: { id: true, name: true, provider: true },
    });

    if (!file) {
      return Response.json({ error: "文件不存在" }, { status: 404 });
    }

    const contentType = request.headers.get("content-type") || "";
    
    // 如果是 multipart/form-data，说明是更新文件内容
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fileField = formData.get("file") as File;

      if (!fileField || !(fileField instanceof File)) {
        return Response.json({ error: "未提供文件" }, { status: 400 });
      }

      const originalName = fileField.name;
      const buffer = Buffer.from(await fileField.arrayBuffer());
      const mimeType = mime.getType(originalName) || "unknown";
      const size = buffer.length;

      // 生成新的 hash 文件名
      const crypto = await import("crypto");
      const fileHash = crypto.createHash("sha256")
        .update(originalName + Date.now())
        .digest("hex")
        .substring(0, 16);
      const fileExtension = mime.getExtension(mimeType) || "";
      const hashedName = `${fileHash}${fileExtension ? "." + fileExtension : ""}`;

      // 删除旧文件
      const storageManager = getStorageManager();
      if (file.provider === 'pocketbase') {
        await storageManager.deleteFile(file.name, 'pocketbase');
      }

      // 保存新文件
      const metadata = await storageManager.saveFile({
        buffer,
        fileName: hashedName,
        mimeType,
        size,
      });

      // 更新数据库记录
      const updatedFile = await prisma.file.update({
        where: { id: fileId },
        data: {
          name: hashedName,
          displayName: originalName,
          mimeType,
          size: BigInt(size),
          provider: metadata.provider,
          data: metadata.provider === 'database' ? buffer : undefined,
        },
        select: {
          id: true,
          name: true,
          displayName: true,
          mimeType: true,
          size: true,
          provider: true,
          groupId: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      revalidateTag('files', {});

      return Response.json(serializeFileRecord(updatedFile), { status: 200 });
    } else {
      // JSON 格式，更新文件名和/或分组
      const body = await request.json();
      const { displayName, groupId } = body;

      const dataToUpdate: any = {};

      if (displayName !== undefined) {
        if (!displayName || displayName.trim() === "") {
          return Response.json({ error: "显示文件名不能为空" }, { status: 400 });
        }
        dataToUpdate.displayName = displayName.trim();
      }

      if (groupId !== undefined) {
        if (groupId === null || groupId === "") {
          dataToUpdate.groupId = null;
        } else {
          const parsedGid = parseInt(String(groupId), 10);
          if (isNaN(parsedGid)) {
            return Response.json({ error: "无效的分组ID" }, { status: 400 });
          }
          dataToUpdate.groupId = parsedGid;
        }
      }

      if (Object.keys(dataToUpdate).length === 0) {
        return Response.json({ error: "未提供任何更新内容" }, { status: 400 });
      }

      const updatedFile = await prisma.file.update({
        where: { id: fileId },
        data: dataToUpdate,
        select: {
          id: true,
          name: true,
          displayName: true,
          mimeType: true,
          size: true,
          provider: true,
          groupId: true,
          createdAt: true,
          updatedAt: true,
          group: {
            select: { id: true, name: true, color: true },
          },
        },
      });

      revalidateTag('files', {});

      return Response.json(serializeFileRecord(updatedFile), { status: 200 });
    }
  } catch (error: any) {
    return Response.json(
      { error: `更新失败：${error?.message || "未知错误"}` },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const fileId = parseInt(params.id, 10);
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: { id: true, name: true, provider: true },
    });

    if (!file) {
      return new Response("File not found", {
        status: 404,
      });
    }

    const storageManager = getStorageManager();

    if (file.provider === 'pocketbase') {
      await storageManager.deleteFile(file.name, 'pocketbase');
    }

    await prisma.file.delete({ where: { id: fileId } });
    return new Response("ok", {
      status: 200,
    });
  } catch (error) {
    return new Response(`error: ${error.message}`, {
      status: 400,
    });
  }
}
