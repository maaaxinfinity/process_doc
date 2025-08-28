"use client";

import { Button } from "@/components/ui/button";
import type { File } from "@prisma/client";
import {
  CheckCircle,
  Clock,
  Download,
  FileText,
  Inbox,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface FilesListProps {
  projectId: string;
}

export function FilesList({ projectId }: FilesListProps) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const pageSize = 20; // 每页文件数量

  const fetchFiles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/projects/${projectId}/files?page=${page}&pageSize=${pageSize}`,
      );

      if (!response.ok) {
        throw new Error("获取文件失败");
      }

      const data = await response.json();

      // 如果是第一页，替换文件列表，否则追加
      setFiles((prev) => (page === 1 ? data.files : [...prev, ...data.files]));
      setHasMore(data.hasMore);
    } catch (err) {
      console.error("获取文件时出错:", err);
      setError("加载文件失败，请重试。");
    } finally {
      setLoading(false);
    }
  }, [page, projectId]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function handleDownload(fileId: string) {
    try {
      const response = await fetch(`/api/files/${fileId}/download`);

      if (!response.ok) {
        throw new Error("下载文件失败");
      }

      // 从Content-Disposition头获取文件名
      const contentDisposition = response.headers.get("Content-Disposition");
      const filename = contentDisposition
        ? contentDisposition.split("filename=")[1].replace(/"/g, "")
        : "download";

      // 从响应创建blob
      const blob = await response.blob();

      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();

      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("下载文件时出错:", err);
      alert("下载文件失败，请重试。");
    }
  }

  async function handleDelete(fileId: string) {
    if (!confirm("确定要删除这个文件吗？")) {
      return;
    }

    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("删除文件失败");
      }

      // 从列表中移除删除的文件
      setFiles(files.filter((file) => file.id !== fileId));

      // 如果已选中，也从选中列表中移除
      setSelectedFiles(selectedFiles.filter((id) => id !== fileId));

      router.refresh();
    } catch (err) {
      console.error("删除文件时出错:", err);
      alert("删除文件失败，请重试。");
    }
  }

  function handleSelectFile(fileId: string) {
    setSelectedFiles((prev) =>
      prev.includes(fileId)
        ? prev.filter((id) => id !== fileId)
        : [...prev, fileId],
    );
  }

  function handleSelectAll() {
    if (selectedFiles.length === files.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(files.map((file) => file.id));
    }
  }

  async function handleBulkDownload() {
    if (selectedFiles.length === 0) return;

    try {
      const response = await fetch("/api/files/download-zip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileIds: selectedFiles,
          projectId,
        }),
      });

      if (!response.ok) {
        throw new Error("批量下载文件失败");
      }

      // 从响应创建blob
      const blob = await response.blob();

      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `project-${projectId}-files.zip`;
      document.body.appendChild(a);
      a.click();

      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("批量下载文件时出错:", err);
      alert("批量下载文件失败，请重试。");
    }
  }

  async function handleBulkDelete() {
    if (selectedFiles.length === 0) return;

    if (!confirm(`确定要删除这 ${selectedFiles.length} 个文件吗？`)) {
      return;
    }

    try {
      const response = await fetch("/api/files/bulk-delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileIds: selectedFiles,
          projectId,
        }),
      });

      if (!response.ok) {
        throw new Error("批量删除文件失败");
      }

      // 从列表中移除删除的文件
      setFiles(files.filter((file) => !selectedFiles.includes(file.id)));

      // 清空选择
      setSelectedFiles([]);

      router.refresh();
    } catch (err) {
      console.error("批量删除文件时出错:", err);
      alert("批量删除文件失败，请重试。");
    }
  }

  if (loading && files.length === 0) {
    return (
      <div className="flex items-center justify-center p-12">
        <RefreshCw className="h-6 w-6 text-primary animate-spin mr-2" />
        <span>加载文件中...</span>
      </div>
    );
  }

  if (error && files.length === 0) {
    return (
      <div className="text-red-500 p-8 text-center border rounded-lg">
        <p className="mb-4">{error}</p>
        <Button onClick={fetchFiles} variant="outline" size="sm">
          重试
        </Button>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="text-center p-12 border rounded-lg glassmorphism">
        <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-primary/10 mb-4">
          <Inbox className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium">没有找到文件</h3>
        <p className="text-muted-foreground mt-2 mb-4">上传文件开始使用。</p>
        <Button
          variant="outline"
          onClick={() => router.refresh()}
          size="sm"
          className="gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>刷新</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {selectedFiles.length > 0 && (
        <div className="flex justify-between items-center p-4 glassmorphism rounded-lg">
          <span className="font-medium">
            {selectedFiles.length} 个文件已选择
          </span>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBulkDownload}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              <span>下载选中文件</span>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>删除选中文件</span>
            </Button>
          </div>
        </div>
      )}

      <div className="glassmorphism rounded-lg overflow-hidden shadow-sm">
        <table className="fancy-table">
          <thead>
            <tr>
              <th className="w-12 text-center">
                <input
                  type="checkbox"
                  checked={
                    selectedFiles.length === files.length && files.length > 0
                  }
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
              </th>
              <th>文件名</th>
              <th>大小</th>
              <th>日期</th>
              <th>状态</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id} className="group">
                <td className="text-center">
                  <input
                    type="checkbox"
                    checked={selectedFiles.includes(file.id)}
                    onChange={() => handleSelectFile(file.id)}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-medium">{file.name}</span>
                  </div>
                </td>
                <td className="text-muted-foreground">
                  {formatFileSize(file.size)}
                </td>
                <td className="text-muted-foreground">
                  {new Date(file.createdAt).toLocaleString()}
                </td>
                <td>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      file.processed
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {file.processed ? (
                      <>
                        <CheckCircle className="h-3 w-3" /> 已处理
                      </>
                    ) : (
                      <>
                        <Clock className="h-3 w-3" /> 待处理
                      </>
                    )}
                  </span>
                </td>
                <td>
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(file.id)}
                      className="opacity-70 hover:opacity-100 gap-1"
                    >
                      <Download className="h-4 w-4" />
                      <span>下载</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(file.id)}
                      className="text-red-500 opacity-70 hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-950/20 gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>删除</span>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="flex justify-center mt-6">
          <Button
            variant="outline"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={loading}
            className="gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>加载中...</span>
              </>
            ) : (
              <>
                <span>加载更多</span>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
