import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { prisma } from '@/lib/db';

interface Params {
  params: {
    id: string;
  };
}

// Get a specific file
export async function GET(req: NextRequest, { params }: Params) {
  try {
    const file = await prisma.file.findUnique({
      where: { id: params.id },
    });

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error('Error fetching file:', error);
    return NextResponse.json(
      { error: 'Failed to fetch file' },
      { status: 500 }
    );
  }
}

// Delete a file
export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const file = await prisma.file.findUnique({
      where: { id: params.id },
    });

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Delete file from disk
    try {
      await unlink(file.path);
    } catch (err) {
      console.error('Error deleting file from disk:', err);
      // Continue even if file doesn't exist on disk
    }

    // Delete file from database
    await prisma.file.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    );
  }
}
