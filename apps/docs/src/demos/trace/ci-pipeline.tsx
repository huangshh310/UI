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
import { BUILD_LOG, FAILED_LOG, PASS_LOG } from "./data";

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
        <Trace data={nodes} defaultExpanded={["test"]} aria-label="CI 流水线步骤" />
      </div>
    </div>
  );
}
