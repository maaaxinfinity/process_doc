import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClientBody from "./ClientBody";
import Script from "next/script";
import { SiteHeader } from '@/components/side-header';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "文档处理平台 - 高效管理您的文档",
  description: "专业的文档处理平台，帮助您高效管理、处理和分析文档",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
      </head>
      <body suppressHydrationWarning className="antialiased min-h-screen bg-background font-sans">
        <ClientBody>
          <div className="relative flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
            <footer className="border-t py-6 md:py-0">
              <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
                <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                  © {new Date().getFullYear()} 文档处理平台. 保留所有权利.
                </p>
              </div>
            </footer>
          </div>
        </ClientBody>
      </body>
    </html>
  );
}
