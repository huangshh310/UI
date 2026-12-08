/**
 * 示例：小号凸起贴片作为列表行媒体位，搭配文件标题与更新信息。
 */
"use client";

import { IconTile } from "@matt-ui/ui";
import { FileText } from "lucide-react";

const ROWS = [
  { title: "第四季度设计评审.pdf", meta: "林晚 更新于 2 小时前", tone: "" },
  { title: "组件库 Tokens 规范", meta: "陈默 更新于昨天", tone: "text-primary" },
  { title: "发布清单 v2.4", meta: "系统生成 · 3 天前", tone: "text-success" },
];

export default function IconTileListRowDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {ROWS.map(({ title, meta, tone }) => (
        <div
          key={title}
          className="flex items-center gap-3 rounded-xl border border-solid border-border bg-card p-3"
        >
          <IconTile variant="elevated" size="sm" className={tone || undefined}>
            <FileText />
          </IconTile>
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-medium text-foreground">{title}</p>
            <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{meta}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
