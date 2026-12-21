"use client";

/**
 * 数据状态：status 驱动步骤区域的加载骨架、空态与带重试的错误态，标题栏在各状态下保持可见。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { Trace, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_RUN_NODES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TraceStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-foreground">修复结算页金额计算错误</p>
        <span className="font-mono text-[10px] text-muted-foreground">run-4821</span>
      </div>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace
          aria-label="数据状态轨迹示例"
          status={status}
          data={status === "success" ? AGENT_RUN_NODES : undefined}
          error="轨迹服务暂时不可用，请稍后重试。"
          onRetry={() => setStatus("success")}
          labels={{ empty: "这次运行还没有产生步骤" }}
        />
      </div>
    </div>
  );
}
