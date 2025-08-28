import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { id } = await params;
  try {
    const { searchParams } = new URL(req.url);
    const page = Number.parseInt(searchParams.get("page") || "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") || "20", 10);
    const skip = (page - 1) * pageSize;

    // Get files for the project with pagination
    const files = await prisma.file.findMany({
      where: { projectId: id },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize + 1, // Take one extra to determine if there are more
    });

    // Check if there are more files
    const hasMore = files.length > pageSize;

    // Remove the extra file if we took one
    const paginatedFiles = hasMore ? files.slice(0, pageSize) : files;

    return NextResponse.json({
      files: paginatedFiles,
      hasMore,
      page,
      pageSize,
    });
  } catch (error) {
    console.error("Error fetching files:", error);
    return NextResponse.json(
      { error: "获取文件失败" },
      { status: 500 },
    );
  }
}
