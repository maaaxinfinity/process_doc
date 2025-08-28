"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cloud, FileText, Loader2, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface FileUploadFormProps {
  projectId: string;
}

export function FileUploadForm({ projectId }: FileUploadFormProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Filter out any non-text files if needed
    // const textFiles = acceptedFiles.filter(file => file.type.startsWith('text/') || file.name.endsWith('.txt'));
    setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // Accept only text files if needed
    // accept: { 'text/plain': ['.txt', '.text', '.md'] }
  });

  async function handleUpload() {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Create a FormData object to send the files
      const formData = new FormData();
      formData.append("projectId", projectId);

      // Add all selected files to the form data
      for (const file of selectedFiles) {
        formData.append("files", file);
      }

      // 模拟上传进度
      const uploadTimer = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(uploadTimer);
            return prev;
          }
          return prev + 5;
        });
      }, 200);

      // Use fetch to upload the files
      const response = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      clearInterval(uploadTimer);
      setUploadProgress(100);

      if (!response.ok) {
        throw new Error("文件上传失败");
      }

      // Clear the selected files after successful upload
      setSelectedFiles([]);

      // Refresh the page to show the newly uploaded files
      router.refresh();
    } catch (error) {
      console.error("上传文件时出错:", error);
      alert("文件上传失败，请重试。");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 500);
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <Card
        {...getRootProps()}
        className={`p-8 border-dashed glassmorphism cursor-pointer transition-all duration-300 ${
          isDragActive
            ? "border-primary border-2 bg-primary/5 scale-[1.02]"
            : "hover:border-primary/50 hover:bg-primary/5"
        }`}
      >
        <input {...getInputProps()} />
        <div className="text-center">
          <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-primary/10 mb-4">
            <Cloud className="h-8 w-8 text-primary" />
          </div>
          {isDragActive ? (
            <p className="text-lg font-medium text-primary">
              将文件拖放到这里 ...
            </p>
          ) : (
            <p className="text-lg font-medium">
              将文件拖放到这里，或点击选择文件
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-2">
            上传文本文件进行处理，支持各种格式
          </p>
        </div>
      </Card>

      {selectedFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">
              已选择文件 ({selectedFiles.length})
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedFiles([])}
              disabled={uploading}
              className="text-muted-foreground hover:text-foreground"
            >
              清除全部
            </Button>
          </div>
          <div className="max-h-60 overflow-y-auto border rounded-md glassmorphism">
            <ul className="divide-y divide-border">
              {selectedFiles.map((file, index) => (
                <li
                  key={`${file.name}-${file.lastModified}`}
                  className="flex items-center justify-between p-3 group hover:bg-primary/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium truncate max-w-xs">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="opacity-50 group-hover:opacity-100"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>上传中...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={uploading || selectedFiles.length === 0}
            className="gradient-button w-full h-10 rounded-lg"
          >
            {uploading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>上传中 ({uploadProgress}%)</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <span>上传 {selectedFiles.length} 个文件</span>
              </div>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
