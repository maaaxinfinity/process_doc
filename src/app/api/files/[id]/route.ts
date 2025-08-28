import { unlink } from "node:fs/promises";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

// Get a specific file
export async function GET(
  _req: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const file = await prisma.file.findUnique({
      where: { id: context.params.id },
    });

    if (!file) {
      return NextResponse.json({ error: "文件未找到" }, { status: 404 });
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error("Error fetching file:", error);
    return NextResponse.json(
      { error: "获取文件失败" },
      { status: 500 },
    );
  }
}

// Delete a file
export async function DELETE(
  _req: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const file = await prisma.file.findUnique({
      where: { id: context.params.id },
    });

    if (!file) {
      return NextResponse.json({ error: "文件未找到" }, { status: 404 });
    }

    // Delete file from disk
    try {
      await unlink(file.path);
    } catch (err) {
      console.error("Error deleting file from disk:", err);
      // Continue even if file doesn't exist on disk
    }

    // Delete file from database
    await prisma.file.delete({
      where: { id: context.params.id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "删除文件失败" },
      { status: 500 },
    );
  }
}
