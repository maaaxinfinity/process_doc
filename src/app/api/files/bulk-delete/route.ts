import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { prisma } from '@/lib/db';

interface File {
  id: string;
  name: string;
  path: string;
  size: number;
  mimeType: string;
  content: string | null;
  createdAt: Date;
  updatedAt: Date;
  processed: boolean;
  projectId: string;
}

export async function DELETE(req: NextRequest) {
  try {
    const { fileIds, projectId } = await req.json();

    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      return NextResponse.json(
        { error: 'File IDs are required' },
        { status: 400 }
      );
    }

    // Get files from database
    const files = await prisma.file.findMany({
      where: {
        id: { in: fileIds },
        projectId,
      },
    });

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files found' },
        { status: 404 }
      );
    }

    // Delete files from disk
    const deletePromises = files.map(async (file: File) => {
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
      message: `${files.length} files deleted successfully`,
      deletedCount: files.length,
    });
  } catch (error) {
    console.error('Error deleting files:', error);
    return NextResponse.json(
      { error: 'Failed to delete files' },
      { status: 500 }
    );
  }
}
