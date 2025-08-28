import { ProcessingTask } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json(
        { error: "任务ID是必填项" },
        { status: 400 },
      );
    }

    const task = await prisma.processingTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return NextResponse.json({ error: "任务未找到" }, { status: 404 });
    }

    return NextResponse.json({
      id: task.id,
      status: task.status,
      progress: task.progress,
      processedFiles: task.processedFiles,
      totalFiles: task.totalFiles,
      generatedReports: task.generatedReports,
      completed: task.completed,
      error: task.error,
    });
  } catch (error) {
    console.error("Error checking processing status:", error);
    return NextResponse.json(
      { error: "检查处理状态失败" },
      { status: 500 },
    );
  }
}
