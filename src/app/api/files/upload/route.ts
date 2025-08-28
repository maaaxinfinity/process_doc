import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/db';

// Helper to ensure the upload directory exists
async function ensureUploadDir(projectId: string) {
  const uploadDir = path.join(process.cwd(), 'uploads', projectId);
  await mkdir(uploadDir, { recursive: true });
  return uploadDir;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const projectId = formData.get('projectId') as string;

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Ensure upload directory exists
    const uploadDir = await ensureUploadDir(projectId);

    // Get all files from the form data
    const files = formData.getAll('files') as File[];

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      );
    }

    // Process each file
    const savedFiles = await Promise.all(
      files.map(async (file) => {
        const fileName = file.name;
        const filePath = path.join(uploadDir, fileName);

        // Save file to disk
        const buffer = Buffer.from(await file.arrayBuffer());
        await writeFile(filePath, buffer);

        // For text files, we can read and store the content
        let content = null;
        if (file.type.startsWith('text/') ||
            fileName.endsWith('.txt') ||
            fileName.endsWith('.md')) {
          content = buffer.toString('utf-8');
        }

        // Save file metadata to database
        const savedFile = await prisma.file.create({
          data: {
            name: fileName,
            path: filePath,
            size: file.size,
            mimeType: file.type || 'application/octet-stream',
            content,
            projectId,
          },
        });

        return savedFile;
      })
    );

    return NextResponse.json(
      { message: `${savedFiles.length} files uploaded successfully` },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error uploading files:', error);
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    );
  }
}

// Increase payload size limit for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};
