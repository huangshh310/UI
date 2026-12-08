/**
 * 示例：图标之外的内容——首字母与计数，
 * 以及把贴片渲染为带可访问名称的链接。
 */
"use client";

import { IconTile } from "@matt-ui/ui";

export default function IconTileContentDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <IconTile variant="elevated" size="lg">
          <span className="text-sm font-semibold">云</span>
        </IconTile>
        <span className="text-sm text-muted-foreground">首字母</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconTile variant="outline" size="lg" radius="full">
          <span className="text-xs font-medium text-muted-foreground">+9</span>
        </IconTile>
        <span className="text-sm text-muted-foreground">计数</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconTile
          variant="elevated"
          size="lg"
          render={<a href="#files" aria-label="打开文件" />}
          className="transition-colors hover:bg-accent"
        >
          <span className="text-sm font-semibold">文</span>
        </IconTile>
        <span className="text-sm text-muted-foreground">链接</span>
      </div>
    </div>
  );
}
