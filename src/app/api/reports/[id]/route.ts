import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";

// Get a specific report
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const report = await prisma.report.findUnique({
      where: { id: params.id },
    });

    if (!report) {
      return NextResponse.json({ error: "报告未找到" }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("Error fetching report:", error);
    return NextResponse.json(
      { error: "获取报告失败" },
      { status: 500 },
    );
  }
}

// Delete a report
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await prisma.report.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error deleting report:", error);
    return NextResponse.json(
      { error: "删除报告失败" },
      { status: 500 },
    );
  }
}
