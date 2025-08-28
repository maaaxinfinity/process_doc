import { NextRequest, NextResponse } from 'next/server';
import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import archiver from 'archiver';
import { Readable, PassThrough } from 'stream';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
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

    // Create a pass-through stream to pipe the archive data through
    const passThrough = new PassThrough();

    // Create zip archive
    const archive = archiver('zip', {
      zlib: { level: 9 }, // Compression level
    });

    // Pipe archive data to the pass-through stream
    archive.pipe(passThrough);

    // Add each file to the archive
    for (const file of files) {
      try {
        // Check if file exists on disk
        await stat(file.path);

        // Add file to archive
        archive.append(createReadStream(file.path), {
          name: file.name,
        });
      } catch (err) {
        console.error(`Error adding file ${file.id} to archive:`, err);
        // Skip this file and continue with others
      }
    }

    // Finalize the archive
    await archive.finalize();

    // Set appropriate headers
    const headers = new Headers();
    headers.set('Content-Disposition', `attachment; filename="files.zip"`);
    headers.set('Content-Type', 'application/zip');

    // Create a new ReadableStream to send to the client
    const stream = new ReadableStream({
      start(controller) {
        passThrough.on('data', (chunk) => {
          controller.enqueue(chunk);
        });
        passThrough.on('end', () => {
          controller.close();
        });
        passThrough.on('error', (err) => {
          controller.error(err);
        });
      },
    });

    // Return response with the new stream
    return new NextResponse(stream, {
      headers,
    });
  } catch (error) {
    console.error('Error creating zip archive:', error);
    return NextResponse.json(
      { error: 'Failed to create zip archive' },
      { status: 500 }
    );
  }
}
