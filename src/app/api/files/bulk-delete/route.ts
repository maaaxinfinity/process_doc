import { unlink } from "node:fs/promises";
import { prisma } from "@/lib/db";
import type { File } from "@prisma/client";
import { type NextRequest, NextResponse } from "next/server";

export async function DELETE(req: NextRequest) {
  try {
    const { fileIds, projectId } = await req.json();

    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      return NextResponse.json(
        { error: "文件ID是必填项" },
        { status: 400 },
      );
    }

    // Get files from database
    const files: File[] = await prisma.file.findMany({
      where: {
        id: { in: fileIds },
        projectId,
      },
    });

    if (files.length === 0) {
      return NextResponse.json({ error: "未找到任何文件" }, { status: 404 });
    }

    // Delete files from disk
    const deletePromises = files.map(async (file) => {
      try {
        await unlink(file.path);
      } catch (err) {
        console.error(`Error deleting file ${file.id} from disk:`, err);
        // Continue even if file doesn't exist on disk
      }
    });

    await Promise.all(deletePromises);

    // Delete files from database
    await prisma.file.deleteMany({
      where: {
        id: { in: fileIds },
        projectId,
      },
    });

    return NextResponse.json({
      message: `成功删除 ${files.length} 个文件`,
      deletedCount: files.length,
    });
  } catch (error) {
    console.error("Error deleting files:", error);
    return NextResponse.json(
      { error: "删除文件失败" },
      { status: 500 },
    );
  }
}
