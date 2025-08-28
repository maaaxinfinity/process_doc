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
import { FolderKanban, Sparkles } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CreateProjectButton } from "./components/create-project-button";
import { ProjectsList } from "./components/projects-list";

export default function ProjectsPage() {
  return (
    <div className="container mx-auto py-8 lg:py-12 relative">
      {/* 装饰背景元素 */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl opacity-60 -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl opacity-40 -z-10" />

      {/* 页面标题区域 */}
      <div className="mb-12 space-y-4 relative">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>项目中心</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <FolderKanban className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground bg-clip-text bg-gradient-to-r from-foreground to-foreground/80">
            项目管理
          </h1>
        </div>
        <p className="text-muted-foreground max-w-3xl text-lg">
          在这里您可以创建和管理您的文档处理项目。每个项目可以包含多个文件和生成的报告。
        </p>
      </div>

      {/* 项目列表标题和创建按钮 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">您的项目</h2>
          <p className="text-sm text-muted-foreground">
            创建、管理和组织您的所有项目。
          </p>
        </div>
        <CreateProjectButton />
      </div>

      {/* 项目列表容器 */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/5 -z-10 rounded-2xl opacity-50" />
        <div className="glassmorphism rounded-xl p-6 shadow-sm">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                  <p className="text-sm text-muted-foreground mt-3">
                    加载项目中...
                  </p>
                </div>
              </div>
            }
          >
            <ProjectsList />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
