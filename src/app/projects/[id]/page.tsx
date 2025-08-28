import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { Calendar, ChevronLeft, Files, Folder } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FileUploadForm } from "./components/file-upload-form";
// These are client components and should have "use client"; at the top of their files.
import { FilesList } from "./components/files-list";

async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      _count: {
        select: { files: true, reports: true },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return project;
}

export default async function ProjectPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const project = await getProject(id);

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col gap-2 mb-8">
        <Link
          href="/projects"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 w-fit"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>返回项目列表</span>
        </Link>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10">
              <Folder className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Files className="h-4 w-4" />
              <span>{project._count.files} 个文件</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>
                创建于 {new Date(project.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {project.description && (
        <div className="mb-8 p-4 rounded-lg glassmorphism">
          <p className="text-muted-foreground">{project.description}</p>
        </div>
      )}

      <div className="grid gap-10">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-xl font-bold">上传文件</h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <FileUploadForm projectId={id} />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-xl font-bold">项目文件</h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <Suspense
            fallback={
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                <span className="ml-3">加载文件中...</span>
              </div>
            }
          >
            <FilesList projectId={id} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
