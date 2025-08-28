import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowRight,
  BarChart,
  FileText,
  FolderKanban,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* 英雄区域 - 添加高斯模糊效果 */}
      <section className="container flex flex-col items-center justify-center gap-6 pt-12 pb-16 md:pt-16 md:pb-24 lg:pt-20 lg:pb-32 relative">
        {/* 装饰背景元素 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/5 rounded-full blur-3xl opacity-70 pointer-events-none" />
        <div
          className="absolute top-20 right-10 w-20 h-20 bg-primary/10 rounded-full blur-xl opacity-60 animate-pulse"
          style={{ animationDuration: "8s" }}
        />
        <div
          className="absolute bottom-20 left-10 w-16 h-16 bg-primary/15 rounded-full blur-xl opacity-60 animate-pulse"
          style={{ animationDuration: "12s" }}
        />

        <div className="mx-auto max-w-3xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 mb-6 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" />
            <span>智能文档处理，轻松高效</span>
          </div>
          <h1 className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            欢迎来到文档处理平台
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto">
            在这里，您可以轻松管理项目、上传文件、进行批量处理并生成专业报告。
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 relative z-10">
          <Button
            size="pill-lg"
            variant="gradient"
            className="gap-2 group"
            asChild
          >
            <Link href="/projects">
              开始管理项目
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="pill-lg"
            className="border-2 border-primary/20 hover:bg-primary/5"
            asChild
          >
            <Link href="/process">开始处理文件</Link>
          </Button>
        </div>
      </section>

      {/* 特性区域 - 使用高斯模糊卡片 */}
      <section className="container py-16 md:py-20 lg:py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight inline-block pb-2 border-b-2 border-primary/30">
            平台功能
          </h2>
          <div className="w-16 h-1 bg-primary mx-auto mt-2 rounded-full" />
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <Card className="glassmorphism card-hover overflow-hidden border-primary/20 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mt-10 -mr-10" />
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center rounded-full bg-primary/10 p-3">
                  <FolderKanban className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">项目管理</CardTitle>
              </div>
              <CardDescription className="pt-3 text-sm">
                创建和组织您的文档处理项目。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                每个项目都可以包含多个文件和生成的报告，有效组织您的工作。
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-4 gap-2 group text-primary"
                asChild
              >
                <Link
                  href="/projects"
                  className="h-9 flex items-center justify-center"
                >
                  查看项目
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="glassmorphism card-hover overflow-hidden border-primary/20 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mt-10 -mr-10" />
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center rounded-full bg-primary/10 p-3">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">文件处理</CardTitle>
              </div>
              <CardDescription className="pt-3 text-sm">
                上传文件并进行批量处理。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                利用强大的LLM模型自动分析和总结您的文档，提高工作效率。
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-4 gap-2 group text-primary"
                asChild
              >
                <Link
                  href="/process"
                  className="h-9 flex items-center justify-center"
                >
                  开始处理
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="glassmorphism card-hover overflow-hidden border-primary/20 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mt-10 -mr-10" />
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center rounded-full bg-primary/10 p-3">
                  <BarChart className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">报告查看</CardTitle>
              </div>
              <CardDescription className="pt-3 text-sm">
                查看和管理生成的报告。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                所有处理结果都以易于阅读的报告形式呈现，便于分享和协作。
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-4 gap-2 group text-primary"
                asChild
              >
                <Link
                  href="/reports"
                  className="h-9 flex items-center justify-center"
                >
                  查看报告
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA区域 - 添加渐变背景 */}
      <section className="container py-16 md:py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/10 to-transparent rounded-3xl blur-2xl opacity-70 pointer-events-none" />
        <div className="glassmorphism rounded-2xl p-10 md:p-12 text-center relative overflow-hidden shadow-xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
          <div className="absolute bottom-0 right-0 w-40 h-40 bg-primary/10 rounded-full -mb-20 -mr-20 blur-2xl" />

          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            准备好开始了吗？
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            立即创建您的第一个项目，上传文件，开始享受高效的文档管理体验。
          </p>
          <Button
            size="pill-xl"
            variant="gradient"
            className="shadow-lg shadow-primary/20 h-14 px-12 text-lg"
            asChild
          >
            <Link href="/projects">开始使用</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
