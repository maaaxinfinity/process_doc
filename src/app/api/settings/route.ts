import { decrypt, encrypt } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

// Get the settings (creates default settings if none exist)
export async function GET() {
  try {
    // Get the first settings record (or create default if none exists)
    let settings = await prisma.settings.findFirst();

    if (!settings) {
      // Create default settings
      settings = await prisma.settings.create({
        data: {
          apiKey: "",
          apiEndpoint: "",
          modelName: "",
          accessKey: "",
          batchSize: 10,
          concurrency: 1,
          maxRetries: 3,
          systemPrompt: "",
        },
      });
    }

    // Decrypt sensitive fields before sending to client
    if (settings.apiKey) {
      settings.apiKey = decrypt(settings.apiKey);
    }
    if (settings.accessKey) {
      settings.accessKey = decrypt(settings.accessKey);
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "获取设置失败" },
      { status: 500 },
    );
  }
}

// Update the settings
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // Encrypt sensitive fields before saving
    if (data.apiKey) {
      data.apiKey = encrypt(data.apiKey);
    }
    if (data.accessKey) {
      data.accessKey = encrypt(data.accessKey);
    }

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
          batchSize: Number.parseInt(data.batchSize) || 10,
          concurrency: Number.parseInt(data.concurrency) || 1,
          maxRetries: Number.parseInt(data.maxRetries) || 3,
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
          batchSize: Number.parseInt(data.batchSize) || 10,
          concurrency: Number.parseInt(data.concurrency) || 1,
          maxRetries: Number.parseInt(data.maxRetries) || 3,
          systemPrompt: data.systemPrompt,
        },
      });
    }

    // Decrypt sensitive fields before sending back to client
    if (settings.apiKey) {
      settings.apiKey = decrypt(settings.apiKey);
    }
    if (settings.accessKey) {
      settings.accessKey = decrypt(settings.accessKey);
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "更新设置失败" },
      { status: 500 },
    );
  }
}
