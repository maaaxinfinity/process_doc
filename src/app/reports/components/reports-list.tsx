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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  ArrowLeft,
  BarChart,
  Book,
  Calendar,
  ChevronRight,
  Eye,
  FileBarChart2,
  FileText,
  FolderKanban,
  Loader2,
  Trash2,
} from "lucide-react";
import { marked } from "marked";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Project {
  id: string;
  name: string;
}

interface Report {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  projectId: string;
}

export function ReportsList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialProjectId = searchParams.get("projectId");

  const [projects, setProjects] = useState<Project[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>(
    initialProjectId || "",
  );
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedProjectName, setSelectedProjectName] = useState<string>("");

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch("/api/projects");
        const data = await response.json();
        setProjects(data);

        // 如果initialProjectId未设置但我们有项目，选择第一个
        if (!initialProjectId && data.length > 0) {
          setSelectedProject(data[0].id);
          setSelectedProjectName(data[0].name);
        } else if (initialProjectId) {
          const project = data.find((p: Project) => p.id === initialProjectId);
          if (project) {
            setSelectedProjectName(project.name);
          }
        }
      } catch (err) {
        console.error("获取项目出错:", err);
      }
    }

    fetchProjects();
  }, [initialProjectId]);

  useEffect(() => {
    async function fetchReports() {
      if (!selectedProject) {
        setReports([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await fetch(
          `/api/projects/${selectedProject}/reports`,
        );
        const data = await response.json();
        setReports(data);
      } catch (err) {
        console.error("获取报告出错:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, [selectedProject]);

  const handleSelectProject = (projectId: string) => {
    setSelectedProject(projectId);
    setSelectedReport(null);

    // 更新选中的项目名称
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setSelectedProjectName(project.name);
    }

    // 更新URL而不重新加载
    router.push(`/reports?projectId=${projectId}`, { scroll: false });
  };

  const handleViewReport = (report: Report) => {
    setSelectedReport(report);
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!confirm("您确定要删除此报告吗？")) {
      return;
    }

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("删除报告失败");
      }

      // 从列表中移除已删除的报告
      setReports(reports.filter((report) => report.id !== reportId));

      // 如果选中的报告被删除，取消选择
      if (selectedReport?.id === reportId) {
        setSelectedReport(null);
      }
    } catch (err) {
      console.error("删除报告出错:", err);
      alert("删除报告失败。请重试。");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-card border rounded-lg shadow-sm">
        <div className="flex items-center gap-2">
          <FolderKanban className="h-5 w-5 text-primary" />
          <label htmlFor="project" className="text-sm font-medium">
            选择项目
          </label>
        </div>
        <Select value={selectedProject} onValueChange={handleSelectProject}>
          <SelectTrigger className="w-full sm:w-[300px] bg-background">
            <SelectValue placeholder="选择一个项目" />
          </SelectTrigger>
          <SelectContent>
            {projects.length === 0 ? (
              <SelectItem value="none" disabled>
                暂无可用项目
              </SelectItem>
            ) : (
              projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => router.push("/projects")}
          >
            <FolderKanban className="h-4 w-4" />
            管理项目
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">加载报告中...</p>
          </div>
        </div>
      ) : (
        <>
          {selectedReport ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setSelectedReport(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  返回报告列表
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleDeleteReport(selectedReport.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  删除报告
                </Button>
              </div>

              <Card className="overflow-hidden border-primary/20 shadow-md">
                <CardHeader className="bg-muted/30 border-b pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl font-bold">
                        {selectedReport.title}
                      </CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(selectedReport.createdAt)}
                      </CardDescription>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <FileBarChart2 className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 overflow-auto max-h-[600px]">
                  <div
                    className="prose max-w-full dark:prose-invert"
                    dangerouslySetInnerHTML={{
                      __html: marked.parse(selectedReport.content) as string,
                    }}
                  />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid md:grid-cols-12 gap-8">
              <div className="md:col-span-12">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <BarChart className="h-5 w-5 text-primary" />
                    <h2 className="text-xl font-bold">
                      {selectedProjectName
                        ? `${selectedProjectName} 的报告`
                        : "所有报告"}
                    </h2>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => router.push("/process")}
                  >
                    <FileText className="h-4 w-4" />
                    处理文件
                  </Button>
                </div>

                {reports.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-lg border border-dashed">
                    <div className="rounded-full bg-primary/10 p-3 mb-4">
                      <AlertCircle className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-medium">暂无报告</h3>
                    <p className="text-muted-foreground mt-2 mb-6 max-w-md">
                      {selectedProject
                        ? "该项目下还没有生成任何报告。请处理一些文件以生成报告。"
                        : "请选择一个项目以查看相关报告。"}
                    </p>
                    <Button className="gap-2" asChild>
                      <Link href="/process">
                        <FileText className="h-4 w-4" />
                        开始处理文件
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {reports.map((report) => (
                      <Card
                        key={report.id}
                        className="group overflow-hidden transition-all duration-300 hover:shadow-md hover:border-primary/30 hover:-translate-y-1"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <CardTitle className="text-lg font-semibold line-clamp-1">
                                {report.title}
                              </CardTitle>
                              <CardDescription className="flex items-center gap-1 text-xs">
                                <Calendar className="h-3 w-3" />
                                {formatDate(report.createdAt)}
                              </CardDescription>
                            </div>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                              <Book className="h-4 w-4 text-primary" />
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pb-3">
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {report.content
                              .substring(0, 100)
                              .replace(/#+\s|[*_]/g, "")}
                            ...
                          </p>
                        </CardContent>
                        <CardFooter className="pt-3 border-t flex justify-between">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteReport(report.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            删除
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1 group-hover:text-primary"
                            onClick={() => handleViewReport(report)}
                          >
                            查看报告
                            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
