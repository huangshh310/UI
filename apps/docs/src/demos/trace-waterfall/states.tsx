"use client";

/**
 * 示例：TraceWaterfall 数据状态切换。标题栏与类型图例在加载、空、错误态下保持可见，
 * 错误态的重试按钮回到成功态。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { TraceWaterfall, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { LAUNCH_TRACE, NOW } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TraceWaterfallStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <TraceWaterfall
        title="Trace · 上线定价页面"
        status={status}
        data={status === "success" ? LAUNCH_TRACE : undefined}
        now={NOW}
        error="追踪服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "这次运行还没有上报跨度" }}
      />
    </div>
  );
}
