import { NextRequest, NextResponse } from 'next/server';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import { prisma } from '@/lib/db';

interface Params {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const fileId = params.id;

    // Get file from database
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Check if file exists on disk
    try {
      await stat(file.path);
    } catch (err) {
      return NextResponse.json(
        { error: 'File not found on disk' },
        { status: 404 }
      );
    }

    // Create read stream for the file
    const fileStream = createReadStream(file.path);

    // Set appropriate headers
    const headers = new Headers();
    headers.set('Content-Disposition', `attachment; filename="${file.name}"`);
    headers.set('Content-Type', file.mimeType || 'application/octet-stream');

    // Return response with file stream
    return new NextResponse(fileStream as any, {
      headers,
    });
  } catch (error) {
    console.error('Error downloading file:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}
