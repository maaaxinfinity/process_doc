"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Folder, FolderPlus, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CreateProjectButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name) return;

    setIsLoading(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
        }),
      });

      if (!response.ok) {
        throw new Error("创建项目失败");
      }

      const data = await response.json();

      // 重置表单并关闭对话框
      setName("");
      setDescription("");
      setOpen(false);

      // 刷新项目列表
      router.refresh();

      // 导航到新创建的项目
      setTimeout(() => {
        router.push(`/projects/${data.id}`);
      }, 500);
    } catch (error) {
      console.error("创建项目出错:", error);
      alert("创建项目失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="gap-2 group transition-all duration-300 shadow-sm hover:shadow-md h-9"
          size="sm"
          aria-label="创建项目"
        >
          <FolderPlus className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span>创建项目</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="space-y-3">
          <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
            <FolderPlus className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">创建新项目</DialogTitle>
          <DialogDescription className="text-center">
            创建一个新项目来组织您的文件和报告。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Folder className="h-4 w-4 text-primary" />
                <label htmlFor="name" className="text-sm font-medium">
                  项目名称
                </label>
              </div>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="输入项目名称"
                className="transition-all duration-300 focus-visible:ring-primary"
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <label htmlFor="description" className="text-sm font-medium">
                  描述 (可选)
                </label>
              </div>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="输入项目描述"
                className="min-h-[100px] resize-y transition-all duration-300 focus-visible:ring-primary"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="w-full sm:w-auto order-2 sm:order-1 h-10"
              disabled={isLoading}
            >
              取消
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto gap-2 group order-1 sm:order-2 h-10"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  创建中...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 transition-transform group-hover:scale-110" />
                  创建项目
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
