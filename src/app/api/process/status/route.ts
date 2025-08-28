import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { ProcessingTask } from '@/generated/prisma/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    const task = await prisma.processingTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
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
    console.error('Error checking processing status:', error);
    return NextResponse.json(
      { error: 'Failed to check processing status' },
      { status: 500 }
    );
  }
}
