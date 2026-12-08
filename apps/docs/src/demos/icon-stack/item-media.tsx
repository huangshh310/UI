/**
 * 示例：把最小尺寸的 IconStack 作为媒体区放进描边列表行，
 * 为包条目、注册表行或初始化清单提供比普通图标更强的视觉锚点。
 */
"use client";

import { IconStack } from "@matt-ui/ui";
import { Package } from "lucide-react";

export default function IconStackItemMediaDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-solid border-border bg-card p-3">
      <IconStack aria-hidden="true" tone="primary" className="h-12 w-11 shrink-0">
        <Package className="size-3 text-primary" />
      </IconStack>
      <div className="min-w-0">
        <p className="m-0 truncate text-sm font-medium text-foreground">Registry 组件包已就绪</p>
        <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
          在紧凑列表行中用 IconStack 作为富媒体位。
        </p>
      </div>
    </div>
  );
}
