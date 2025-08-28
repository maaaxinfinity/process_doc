"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Home,
  FolderKanban,
  FileText,
  BarChart,
  Settings,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: '主页', icon: Home },
    { href: '/projects', label: '项目', icon: FolderKanban },
    { href: '/process', label: '处理', icon: FileText },
    { href: '/reports', label: '报告', icon: BarChart },
    { href: '/settings', label: '设置', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-4">
          <FileText className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">文档处理平台</span>
        </Link>

        {/* 桌面导航 */}
        <nav className="flex items-center justify-between flex-1 text-sm font-semibold max-md:hidden">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-1.5 transition-all duration-250 hover:text-primary',
                  pathname === item.href
                    ? 'text-primary font-semibold'
                    : 'text-muted-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* 移动端菜单按钮 */}
        <Button
          variant="ghost"
          size="sm"
          className="hidden max-md:block mr-4"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* 移动端导航菜单 */}
      {mobileMenuOpen && (
        <div className="max-md:block hidden border-t bg-background">
          <nav className="container py-4 flex flex-col space-y-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-md transition-colors',
                    pathname === item.href
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
