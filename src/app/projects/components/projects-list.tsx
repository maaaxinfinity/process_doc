"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChevronRight,
  Clock,
  FileText,
  FolderOpen,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Project {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export function ProjectsList() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch("/api/projects");

        if (!response.ok) {
          throw new Error("获取项目失败");
        }

        const data = await response.json();
        setProjects(data);
      } catch (err) {
        console.error("获取项目时出错:", err);
        setError("加载项目失败，请重试。");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("确定要删除这个项目吗？")) {
      return;
    }

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("删除项目失败");
      }

      // 从列表中移除已删除的项目
      setProjects(projects.filter((project) => project.id !== id));
      router.refresh();
    } catch (err) {
      console.error("删除项目时出错:", err);
      alert("删除项目失败，请重试。");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <div className="absolute inset-0 flex items-center justify-center">
              <FolderOpen className="h-5 w-5 text-primary animate-pulse" />
            </div>
          </div>
          <div className="text-center space-y-1">
            <p className="font-medium text-foreground">正在加载项目</p>
            <p className="text-sm text-muted-foreground">请稍等片刻...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-destructive">
        <div className="rounded-full bg-destructive/10 p-3 mb-4">
          <Trash2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold">{error}</h3>
        <p className="text-sm text-muted-foreground mt-1">请刷新页面重试</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg opacity-50 animate-pulse" />
          <div className="relative rounded-full bg-gradient-to-br from-primary/20 to-primary/5 p-4 border border-primary/20">
            <FolderOpen className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent mb-3">
          暂无项目
        </h3>
        <p className="text-muted-foreground text-lg mb-8 max-w-md leading-relaxed">
          开始您的第一个项目，高效管理文档和报告
        </p>
        <Button
          className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          asChild
        >
          <Link
            href="#"
            onClick={() =>
              document
                .querySelector<HTMLButtonElement>('[aria-label="创建项目"]')
                ?.click()
            }
          >
            <Plus className="h-5 w-5" />
            创建第一个项目
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <Card
          key={project.id}
          className="group overflow-hidden transition-all duration-300 border border-primary/20 hover:border-primary/40 bg-gradient-to-br from-card to-card/80 hover:from-card/90 hover:to-card/70 shadow-sm hover:shadow-lg transform hover:-translate-y-1"
        >
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <FolderOpen className="h-4 w-4 text-primary" />
                </div>
                <CardTitle className="text-xl font-semibold line-clamp-1">
                  {project.name}
                </CardTitle>
              </div>
            </div>
            <CardDescription className="flex items-center gap-1 text-xs mt-2">
              <Clock className="h-3 w-3" />
              创建于{" "}
              {new Date(project.createdAt).toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-3">
            <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
              {project.description || "暂无描述"}
            </p>

            <div className="flex items-center gap-2 mt-4">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                <FileText className="h-3 w-3 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">
                管理项目文件
              </span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between pt-3 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => handleDelete(project.id)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              删除
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 group-hover:text-primary"
              asChild
            >
              <Link href={`/projects/${project.id}`}>
                查看详情
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
