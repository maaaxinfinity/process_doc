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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle,
  Cpu,
  Globe,
  Key,
  Layers,
  Loader2,
  Lock,
  MessageSquare,
  RefreshCw,
  Save,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Settings {
  id: string;
  apiKey: string;
  apiEndpoint: string;
  modelName: string;
  accessKey: string;
  batchSize: number;
  concurrency: number;
  maxRetries: number;
  systemPrompt: string;
}

export function SettingsForm() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch("/api/settings");
        if (!response.ok) {
          throw new Error("获取设置失败");
        }
        const data = await response.json();
        setSettings(data);
      } catch (err) {
        console.error("获取设置出错:", err);
        setError("加载设置失败，请重试。");
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setSettings((prev) => (prev ? { ...prev, [id]: value } : null));
    setSuccess(false);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setSettings((prev) =>
      prev ? { ...prev, [id]: Number.parseInt(value, 10) || 0 } : null,
    );
    setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        throw new Error("保存设置失败");
      }

      setSuccess(true);
      router.refresh(); // 刷新以反映任何更改
    } catch (err) {
      console.error("保存设置出错:", err);
      setError("保存设置失败，请重试。");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">加载设置中...</p>
        </div>
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-destructive">
        <div className="rounded-full bg-destructive/10 p-3 mb-4">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold">{error}</h3>
        <p className="text-sm text-muted-foreground mt-1">请刷新页面重试</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <div className="rounded-full bg-primary/10 p-3 mb-4">
          <AlertCircle className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">未找到设置</h3>
        <p className="text-sm mt-1">系统将创建默认设置</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-primary/20 shadow-sm hover:shadow-md transition-all duration-300">
        <CardHeader className="space-y-1 pb-6 border-b">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl font-semibold">系统设置</CardTitle>
          </div>
          <CardDescription className="pt-1.5">
            配置您的 LLM API 和文档处理参数
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 text-green-600">
              <CheckCircle className="h-5 w-5 shrink-0" />
              <p>设置已成功保存！</p>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="text-lg font-medium">API 配置</h3>

            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-primary" />
                <label htmlFor="apiKey" className="text-sm font-medium">
                  LLM API 密钥
                </label>
              </div>
              <Input
                id="apiKey"
                type="password"
                value={settings.apiKey || ""}
                onChange={handleChange}
                placeholder="输入您的 LLM API 密钥"
                className="bg-background transition-all duration-300"
              />
              <p className="text-xs text-muted-foreground">
                用于访问大型语言模型的 API 密钥
              </p>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary" />
                <label htmlFor="apiEndpoint" className="text-sm font-medium">
                  LLM API 端点
                </label>
              </div>
              <Input
                id="apiEndpoint"
                type="text"
                value={settings.apiEndpoint || ""}
                onChange={handleChange}
                placeholder="例如：https://api.openai.com/v1/chat/completions"
                className="bg-background transition-all duration-300"
              />
              <p className="text-xs text-muted-foreground">
                您的 LLM API 的 URL
              </p>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary" />
                <label htmlFor="modelName" className="text-sm font-medium">
                  LLM 模型名称
                </label>
              </div>
              <Input
                id="modelName"
                type="text"
                value={settings.modelName || ""}
                onChange={handleChange}
                placeholder="例如：gpt-4o"
                className="bg-background transition-all duration-300"
              />
              <p className="text-xs text-muted-foreground">
                用于处理的 LLM 模型名称
              </p>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <label htmlFor="accessKey" className="text-sm font-medium">
                  站点访问密钥 (可选)
                </label>
              </div>
              <Input
                id="accessKey"
                type="password"
                value={settings.accessKey || ""}
                onChange={handleChange}
                placeholder="输入站点访问密钥"
                className="bg-background transition-all duration-300"
              />
              <p className="text-xs text-muted-foreground">
                用于限制应用程序访问的可选密钥
              </p>
            </div>
          </div>

          <div className="space-y-6 pt-4">
            <h3 className="text-lg font-medium">处理配置</h3>

            <div className="grid sm:grid-cols-3 gap-6">
              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  <label htmlFor="batchSize" className="text-sm font-medium">
                    批处理大小
                  </label>
                </div>
                <Input
                  id="batchSize"
                  type="number"
                  min="1"
                  value={settings.batchSize}
                  onChange={handleNumberChange}
                  placeholder="例如：10"
                  className="bg-background transition-all duration-300"
                />
                <p className="text-xs text-muted-foreground">
                  每批处理的文件数量
                </p>
              </div>

              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <label htmlFor="concurrency" className="text-sm font-medium">
                    并发数
                  </label>
                </div>
                <Input
                  id="concurrency"
                  type="number"
                  min="1"
                  value={settings.concurrency}
                  onChange={handleNumberChange}
                  placeholder="例如：1"
                  className="bg-background transition-all duration-300"
                />
                <p className="text-xs text-muted-foreground">
                  并发 LLM 请求数量
                </p>
              </div>

              <div className="grid gap-3">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-primary" />
                  <label htmlFor="maxRetries" className="text-sm font-medium">
                    最大重试次数
                  </label>
                </div>
                <Input
                  id="maxRetries"
                  type="number"
                  min="0"
                  value={settings.maxRetries}
                  onChange={handleNumberChange}
                  placeholder="例如：3"
                  className="bg-background transition-all duration-300"
                />
                <p className="text-xs text-muted-foreground">
                  失败请求的重试次数
                </p>
              </div>
            </div>

            <div className="grid gap-3 pt-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <label htmlFor="systemPrompt" className="text-sm font-medium">
                  系统提示 (可选)
                </label>
              </div>
              <Textarea
                id="systemPrompt"
                value={settings.systemPrompt || ""}
                onChange={handleChange}
                placeholder="输入 LLM 的系统提示"
                rows={5}
                className="bg-background transition-all duration-300 min-h-[120px] resize-y"
              />
              <p className="text-xs text-muted-foreground">
                一个可选的系统提示，用于指导 LLM 的行为
              </p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end py-6 border-t">
          <Button type="submit" disabled={isSaving} className="gap-2">
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                保存设置
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
