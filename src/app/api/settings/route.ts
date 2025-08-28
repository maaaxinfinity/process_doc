import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Get the settings (creates default settings if none exist)
export async function GET() {
  try {
    // Get the first settings record (or create default if none exists)
    let settings = await prisma.settings.findFirst();

    if (!settings) {
      // Create default settings
      settings = await prisma.settings.create({
        data: {
          apiKey: '',
          apiEndpoint: '',
          modelName: '',
          accessKey: '',
          batchSize: 10,
          concurrency: 1,
          maxRetries: 3,
          systemPrompt: '',
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// Update the settings
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // Get the first settings record (or create default if none exists)
    let settings = await prisma.settings.findFirst();

    if (settings) {
      // Update existing settings
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: {
          apiKey: data.apiKey,
          apiEndpoint: data.apiEndpoint,
          modelName: data.modelName,
          accessKey: data.accessKey,
          batchSize: parseInt(data.batchSize) || 10,
          concurrency: parseInt(data.concurrency) || 1,
          maxRetries: parseInt(data.maxRetries) || 3,
          systemPrompt: data.systemPrompt,
        },
      });
    } else {
      // Create new settings
      settings = await prisma.settings.create({
        data: {
          apiKey: data.apiKey,
          apiEndpoint: data.apiEndpoint,
          modelName: data.modelName,
          accessKey: data.accessKey,
          batchSize: parseInt(data.batchSize) || 10,
          concurrency: parseInt(data.concurrency) || 1,
          maxRetries: parseInt(data.maxRetries) || 3,
          systemPrompt: data.systemPrompt,
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
