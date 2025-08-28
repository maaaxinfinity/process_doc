import { readFile } from "node:fs/promises";
import path from "node:path";
import { decrypt } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import type { File, ProcessingTask, Settings } from "@prisma/client";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { projectId, batchSize = 10 } = await req.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "项目ID是必填项" },
        { status: 400 },
      );
    }

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json({ error: "项目未找到" }, { status: 404 });
    }

    // Get settings
    const settings = await prisma.settings.findFirst();

    if (
      !settings ||
      !settings.apiKey ||
      !settings.apiEndpoint ||
      !settings.modelName
    ) {
      return NextResponse.json(
        { error: "LLM API设置未配置" },
        { status: 400 },
      );
    }

    // Decrypt sensitive fields
    if (settings.apiKey) {
      settings.apiKey = decrypt(settings.apiKey);
    }

    // Get unprocessed files for the project
    const files = await prisma.file.findMany({
      where: {
        projectId,
        processed: false,
      },
    });

    if (files.length === 0) {
      return NextResponse.json(
        { error: "项目中没有未处理的文件" },
        { status: 400 },
      );
    }

    // Create a new processing task in the database
    const task = await prisma.processingTask.create({
      data: {
        projectId,
        status: "正在初始化批量处理",
        progress: 0,
        processedFiles: 0,
        totalFiles: files.length,
        generatedReports: 0,
        completed: false,
        startTime: new Date(),
      },
    });

    // Start processing in the background
    processFiles(task.id, projectId, files, batchSize, settings);

    return NextResponse.json({
      taskId: task.id,
      status: "处理已开始",
      totalFiles: files.length,
    });
  } catch (error) {
    console.error("Error starting processing:", error);
    return NextResponse.json(
      { error: "启动处理失败" },
      { status: 500 },
    );
  }
}

// Process files in batches
async function processFiles(
  taskId: string,
  projectId: string,
  files: File[],
  batchSize: number,
  settings: Settings,
) {
  try {
    // Fetch the task from the database
    let task: ProcessingTask | null = await prisma.processingTask.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      console.error(`Task ${taskId} not found in database`);
      return;
    }

    // Update status
    task = await prisma.processingTask.update({
      where: { id: taskId },
      data: { status: "正在处理文件" },
    });

    // Process files in batches
    const batches: File[][] = [];
    for (let i = 0; i < files.length; i += batchSize) {
      batches.push(files.slice(i, i + batchSize));
    }

    // Process each batch
    let processedFiles = 0;
    let generatedReports = 0;

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];

      // Update status in database
      task = await prisma.processingTask.update({
        where: { id: taskId },
        data: { status: `正在处理批次 ${i + 1} / ${batches.length}` },
      });

      try {
        // Process batch
        const _result = await processBatch(projectId, batch, settings);

        // Update counts
        processedFiles += batch.length;
        generatedReports++;

        // Update task progress in database
        task = await prisma.processingTask.update({
          where: { id: taskId },
          data: {
            processedFiles,
            generatedReports,
            progress: Math.round((processedFiles / files.length) * 100),
          },
        });

        // Mark files as processed
        await prisma.file.updateMany({
          where: {
            id: {
              in: batch.map((file) => file.id),
            },
          },
          data: {
            processed: true,
          },
        });
      } catch (error) {
        console.error(`Error processing batch ${i + 1}:`, error);

        // Update status with error in database
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        task = await prisma.processingTask.update({
          where: { id: taskId },
          data: { status: `处理批次 ${i + 1} 时出错: ${errorMessage}` },
        });

        // Try to continue with next batch
      }
    }

    // Update task completion in database
    await prisma.processingTask.update({
      where: { id: taskId },
      data: {
        status: "处理完成",
        completed: true,
        endTime: new Date(),
      },
    });
  } catch (error) {
    console.error("Error in processFiles:", error);

    // Update task with error in database
    const errorMessage = error instanceof Error ? error.message : String(error);
    await prisma.processingTask.update({
      where: { id: taskId },
      data: {
        status: `处理文件时出错: ${errorMessage}`,
        error: errorMessage,
        completed: true,
        endTime: new Date(),
      },
    });
  }
}

// Process a single batch of files
async function processBatch(
  projectId: string,
  files: File[],
  settings: Settings,
) {
  // Extract text content from files
  const fileContents = await Promise.all(
    files.map(async (file) => {
      const filePath = path.join(process.cwd(), file.path);
      try {
        // We will only attempt to read content from text-based files.
        if (file.mimeType.startsWith("text/")) {
          return await readFile(filePath, "utf-8");
        }
        return ""; // Return empty string for non-text files
      } catch (error) {
        console.error(`Error reading file ${filePath}:`, error);
        return ""; // Return empty string if file cannot be read
      }
    }),
  );

  // Skip if no content
  if (fileContents.every((content) => !content)) {
    throw new Error("批处理文件中没有内容");
  }

  // Use LLM to process the batch
  const reportContent = await processWithLLM(fileContents, settings);

  // Generate report title from first file name
  const reportTitle = `报告: ${files[0].name} 及其他 ${files.length - 1} 个文件`;

  // Save the report to the database
  const report = await prisma.report.create({
    data: {
      title: reportTitle,
      content: reportContent,
      projectId,
      sourceFiles: {
        connect: files.map((file) => ({ id: file.id })),
      },
    },
  });

  return report;
}

// Process text with LLM
async function processWithLLM(fileContents: string[], settings: Settings) {
  const combinedContent = fileContents.join("\n\n--- Next Document ---\n\n");

  try {
    const response = await fetch(settings.apiEndpoint as string, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`, // Assuming Bearer token authentication
      },
      body: JSON.stringify({
        model: settings.modelName,
        prompt: settings.systemPrompt
          ? `${settings.systemPrompt}\n\n${combinedContent}`
          : combinedContent,
        // Add other LLM specific parameters as needed
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `LLM API 错误: ${response.status} - ${errorData.message || JSON.stringify(errorData)}`,
      );
    }

    const result = await response.json();
    // Assuming the LLM response contains a 'text' field with the generated report
    return result.text || JSON.stringify(result, null, 2);
  } catch (error) {
    console.error("Error calling LLM API:", error);
    throw new Error(
      `从LLM API获取响应失败: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

// In a real implementation, you'd want to store tasks in a database,
// use a proper task queue like Bull, and implement actual LLM API calls.
