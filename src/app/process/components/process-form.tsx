"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  AlertCircle,
  ArrowRight,
  FileCheck,
  Loader2,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Project {
  id: string;
  name: string;
}

export function ProcessForm() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState<string | null>(null);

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
        setError("无法加载项目列表，请重试。");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId) {
      setError("请选择一个项目");
      return;
    }

    setProcessing(true);
    setError(null);
    setSuccessMessage(null);
    setProcessingStatus("正在开始处理...");

    try {
      // 发送处理请求
      const response = await fetch("/api/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProjectId,
        }),
      });

      if (!response.ok) {
        throw new Error("处理请求失败");
      }

      const { jobId } = await response.json();

      // 监控处理状态
      let statusChecks = 0;
      const maxStatusChecks = 30; // 最多检查30次，约1分钟

      const statusCheck = setInterval(async () => {
        statusChecks++;

        if (statusChecks > maxStatusChecks) {
          clearInterval(statusCheck);
          setProcessingStatus(null);
          setSuccessMessage("处理已在后台继续，请稍后查看报告。");
          setProcessing(false);
          return;
        }

        try {
          const statusResponse = await fetch(
            `/api/process/status?jobId=${jobId}`,
          );
          if (!statusResponse.ok) {
            throw new Error("获取状态失败");
          }

          const statusData = await statusResponse.json();

          if (statusData.status === "completed") {
            clearInterval(statusCheck);
            setProcessingStatus(null);
            setSuccessMessage("处理完成！正在跳转到项目页面...");

            // 添加延迟，给用户看到成功消息的时间
            setTimeout(() => {
              router.push(`/projects/${selectedProjectId}`);
            }, 1500);

            return;
          }
          if (statusData.status === "failed") {
            clearInterval(statusCheck);
            setProcessingStatus(null);
            setError("处理失败，请重试。");
            setProcessing(false);
            return;
          }

          // 更新处理状态
          setProcessingStatus(statusData.message || "正在处理文件...");
        } catch (err) {
          console.error("获取处理状态时出错:", err);
        }
      }, 2000); // 每2秒检查一次状态
    } catch (err) {
      console.error("处理请求出错:", err);
      setError("无法处理文件，请重试。");
      setProcessingStatus(null);
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">加载项目列表...</p>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <Card className="p-6 bg-muted/30 border-dashed">
        <div className="text-center space-y-4">
          <div className="bg-primary/10 rounded-full p-3 w-fit mx-auto">
            <AlertCircle className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-medium">没有可用的项目</h3>
          <p className="text-sm text-muted-foreground">
            您需要先创建一个项目并上传文件才能进行处理。
          </p>
          <Button variant="gradient" size="pill-lg" className="mt-4" asChild>
            <Link href="/projects">创建项目</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="project" className="text-sm font-medium block">
            选择项目
          </label>
          <select
            id="project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 h-10 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            disabled={processing}
            required
          >
            <option value="" disabled>
              -- 选择一个项目 --
            </option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground mt-1">
            选择您要处理的项目。只有包含文件的项目可供选择。
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive p-3 rounded-md flex items-start gap-2">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 p-3 rounded-md flex items-start gap-2">
          <FileCheck className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-sm">{successMessage}</p>
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={processing || !selectedProjectId}
          variant="gradient"
          size="pill-lg"
          className="relative overflow-hidden group"
        >
          {processing ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{processingStatus || "正在处理..."}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 transition-transform group-hover:scale-110" />
              <span>开始处理</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          )}

          {/* 添加动画效果 */}
          <span className="absolute inset-0 w-full h-full bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 opacity-30" />
        </Button>
      </div>
    </form>
  );
}
