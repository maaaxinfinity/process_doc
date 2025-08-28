import { BarChart } from "lucide-react";
import { Suspense } from "react";
import { ReportsList } from "./components/reports-list";

export default async function ReportsPage({
  searchParams: _searchParams,
}: { searchParams: { projectId?: string } }) {
  return (
    <div className="container mx-auto py-8 lg:py-12">
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
            <BarChart className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">报告中心</h1>
        </div>
        <p className="text-muted-foreground max-w-3xl">
          查看和管理由文档处理生成的所有报告。这些报告提供了文档内容的深入分析和摘要。
        </p>
      </div>

      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-background to-accent/5 -z-10 rounded-xl blur-xl opacity-50" />
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">加载报告中...</p>
              </div>
            </div>
          }
        >
          <ReportsList />
        </Suspense>
      </div>
    </div>
  );
}
