import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

// Helper to ensure the upload directory exists
async function ensureUploadDir(projectId: string): Promise<string> {
  const uploadDir = path.join(process.cwd(), "uploads", projectId);
  await mkdir(uploadDir, { recursive: true });
  return uploadDir;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const projectId = formData.get("projectId") as string;

    if (!projectId) {
      return NextResponse.json(
        { error: "项目ID是必填项" },
        { status: 400 },
      );
    }

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json({ error: "项目未找到" }, { status: 404 });
    }

    // Ensure upload directory exists
    const uploadDirAbs = await ensureUploadDir(projectId);

    // Get all files from the form data
    const files = formData.getAll("files") as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: "未提供任何文件" }, { status: 400 });
    }

    // Process each file
    const savedFiles = await Promise.all(
      files.map(async (file) => {
        const fileName = file.name;
        const filePathAbs = path.join(uploadDirAbs, fileName);
        const filePathRel = path.join("uploads", projectId, fileName);

        // Save file to disk
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(filePathAbs, buffer);

        // Save file metadata to database
        const savedFile = await prisma.file.create({
          data: {
            name: fileName,
            path: filePathRel, // Store relative path
            size: file.size,
            mimeType: file.type || "application/octet-stream",
            projectId,
          },
        });

        return savedFile;
      }),
    );

    return NextResponse.json(
      { message: `成功上传 ${savedFiles.length} 个文件` },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error uploading files:", error);
    return NextResponse.json(
      { error: "上传文件失败" },
      { status: 500 },
    );
  }
}

