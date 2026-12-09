"use client";

import {
  Code2,
  FileText,
  FlaskConical,
  GitBranch,
  ListChecks,
  Pencil,
  Search,
  Terminal,
} from "lucide-react";
import { Card, CardContent, Marker, MarkerContent, MarkerIcon } from "@matt-ui/ui";

const PHASES = [
  {
    name: "规划",
    steps: [
      { id: "p1", icon: Search, text: "在 214 个文件中检索 rateLimit(" },
      { id: "p2", icon: FileText, text: "读取 src/lib/rate-limit.ts" },
      { id: "p3", icon: ListChecks, text: "起草 3 步修复计划" },
    ],
  },
  {
    name: "编辑",
    steps: [
      { id: "e1", icon: Pencil, text: "将滑动窗口扩展至 60s" },
      { id: "e2", icon: Code2, text: "在发送路由中接入新限流器" },
      { id: "e3", icon: GitBranch, text: "提交更改至 fix/rate-limit-window" },
    ],
  },
  {
    name: "验证",
    steps: [
      { id: "v1", icon: Terminal, text: "执行 pnpm test rate-limit" },
      { id: "v2", icon: FlaskConical, text: "确认预发环境不再触发 429 限流" },
    ],
  },
] as const;

export default function MarkerPhaseSeparatorsDemo() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4 pt-5">
        <div className="space-y-0.5">
          <p className="m-0 text-sm font-semibold text-foreground">代理运行记录</p>
          <p className="m-0 font-mono text-xs text-muted-foreground">auth-rate-limit · 1m 48s</p>
        </div>

        <div className="flex flex-col gap-3">
          {PHASES.map((phase) => (
            <div key={phase.name} className="flex flex-col gap-3">
              <Marker variant="separator">{phase.name}</Marker>
              {phase.steps.map((step) => {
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
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
