"use client";

/**
 * CI 流水线：构建 / 类型检查 / 单元测试 / 部署四个任务。
 * 失败任务默认展开日志；点击行尾「重试」按钮演示 失败 → 运行中 → 成功 的状态迁移，
 * 按钮点击不会触发展开折叠。
 */
import { Trace } from "@matt-ui/ui";
import type { TraceNode, TraceStatus } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const BUILD_LOG = (
  <div className="rounded-lg border border-solid border-border/70 bg-secondary/40 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
    <p>▸ vite build --mode production</p>
    <p>✓ 1,284 modules transformed in 6.2s</p>
    <p>dist/assets/index-8f3a.js · 142.6 kB · gzip 46.1 kB</p>
  </div>
);

const FAILED_LOG = (
  <div className="rounded-lg border border-solid border-destructive/25 bg-destructive/6 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed">
    <p className="text-destructive">✕ api-contract › 订单列表分页 › 响应缺少 total 字段</p>
    <p className="text-muted-foreground">at packages/api/tests/contract/orders.test.ts:42</p>
    <p className="text-muted-foreground">1 failed · 96 passed · 耗时 11.4s</p>
  </div>
);

const PASS_LOG = (
  <div className="rounded-lg border border-solid border-success/25 bg-success/8 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
    <p className="text-success">✓ 97 passed · 0 failed · 耗时 9.7s</p>
  </div>
);

const RetryButton = ({ onRetry }: { onRetry: () => void }) => (
  <button
    type="button"
    onClick={onRetry}
    className="inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border border-solid border-border/80 bg-card px-2 py-1 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
  >
    <RotateCcw aria-hidden="true" className="size-3" />
    重试
  </button>
);

export default function CiPipelineDemo() {
  const [testStatus, setTestStatus] = useState<TraceStatus>("failed");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const retry = () => {
    setTestStatus("running");
    timerRef.current = setTimeout(() => setTestStatus("success"), 2200);
  };

  const nodes: TraceNode[] = [
    { id: "install", title: "安装依赖（pnpm install --frozen-lockfile）", status: "success" },
    { id: "build", title: "构建产物", status: "success", detail: BUILD_LOG },
    {
      id: "test",
      title: "单元测试与契约测试",
      status: testStatus,
      detail: testStatus === "failed" ? FAILED_LOG : PASS_LOG,
      actions: testStatus === "failed" ? <RetryButton onRetry={retry} /> : undefined,
    },
    {
      id: "deploy",
      title: "部署到生产环境",
      status: testStatus === "success" ? "running" : "pending",
    },
  ];

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-foreground">main · #1847 流水线</p>
        <span className="font-mono text-[10px] text-muted-foreground">commit 9f2c1d</span>
      </div>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace nodes={nodes} defaultExpanded={["test"]} ariaLabel="CI 流水线步骤" />
      </div>
    </div>
  );
}
