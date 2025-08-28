import { FileText, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { ProcessForm } from "./components/process-form";

export default function ProcessPage() {
  return (
    <div className="container mx-auto py-8 lg:py-12 relative">
      {/* 装饰背景元素 */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl opacity-60 -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl opacity-40 -z-10" />

      {/* 页面标题区域 */}
      <div className="mb-12 space-y-4 relative">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>智能处理</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground bg-clip-text bg-gradient-to-r from-foreground to-foreground/80">
            文档处理
          </h1>
        </div>
        <p className="text-muted-foreground max-w-3xl text-lg">
          选择一个项目进行批量文档处理。系统将使用LLM分析文档内容并生成相应的报告。
        </p>
      </div>

      <div className="max-w-3xl mx-auto relative">
        {/* 表单区域背景效果 */}
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-primary/10 to-background -z-10 rounded-2xl blur-xl opacity-80" />

        <div className="glassmorphism rounded-xl p-8 shadow-sm">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-16">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                  <p className="text-sm text-muted-foreground mt-3">
                    加载处理表单中...
                  </p>
                </div>
              </div>
            }
          >
            <ProcessForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
