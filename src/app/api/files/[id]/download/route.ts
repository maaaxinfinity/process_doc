import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(
  _req: NextRequest,
  context: { params: { id: string } },
) {
  try {
    const fileId = context.params.id;

    // Get file from database
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return NextResponse.json({ error: "文件未找到" }, { status: 404 });
    }

    // Check if file exists on disk
    try {
      await stat(file.path);
    } catch (_err) {
      return NextResponse.json(
        { error: "文件在磁盘上未找到" },
        { status: 404 },
      );
    }

    // Create read stream for the file
    const fileStream = createReadStream(file.path);

    // Set appropriate headers
    const headers = new Headers();
    headers.set("Content-Disposition", `attachment; filename="${file.name}"`);
    headers.set("Content-Type", file.mimeType || "application/octet-stream");

    // Return response with file stream
    return new NextResponse(fileStream as unknown as BodyInit, {
      headers,
    });
  } catch (error) {
    console.error("Error downloading file:", error);
    return NextResponse.json(
      { error: "下载文件失败" },
      { status: 500 },
    );
  }
}
