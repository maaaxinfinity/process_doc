import { Settings } from "lucide-react";
import { Suspense } from "react";
import { SettingsForm } from "./components/settings-form";

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-8 lg:py-12">
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
            <Settings className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">系统设置</h1>
        </div>
        <p className="text-muted-foreground max-w-3xl">
          在这里您可以配置应用程序的关键参数，包括API密钥、处理选项和其他系统设置。
        </p>
      </div>

      <div className="max-w-3xl mx-auto relative">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-background to-secondary/5 -z-10 rounded-xl blur-xl opacity-50" />
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">加载设置中...</p>
              </div>
            </div>
          }
        >
          <SettingsForm />
        </Suspense>
      </div>
    </div>
  );
}
