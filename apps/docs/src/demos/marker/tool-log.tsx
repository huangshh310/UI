"use client";

import { BookOpen, FileText, GitBranch, Pencil, Search, Terminal } from "lucide-react";
import { Marker, MarkerContent, MarkerIcon } from "@matt-ui/ui";

const TOOL_STEPS = [
  { id: "branch", icon: GitBranch, text: "已检出分支 fix/rate-limit-window" },
  { id: "search", icon: Search, text: "在 214 个文件中检索 rateLimit(" },
  { id: "read", icon: FileText, text: "读取 src/lib/rate-limit.ts" },
  { id: "edit", icon: Pencil, text: "编辑 src/lib/rate-limit.ts，共 2 处片段" },
  { id: "test", icon: Terminal, text: "执行 pnpm test rate-limit" },
  { id: "docs", icon: BookOpen, text: "查阅限流配额接口说明文档" },
] as const;

export default function MarkerToolLogDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {TOOL_STEPS.map((step) => {
        const Icon = step.icon;
        return (
          <Marker key={step.id}>
            <MarkerIcon>
              <Icon />
            </MarkerIcon>
            <MarkerContent>{step.text}</MarkerContent>
          </Marker>
        );
      })}
    </div>
  );
}
