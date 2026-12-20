"use client";

/**
 * 示例：Waterfall 数据状态切换。标题与展开控制栏在加载、空、错误态下保持可见（控制按钮禁用），
 * 错误态的重试按钮回到成功态。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { Waterfall, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TRACE_SPANS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function WaterfallStatesDemo() {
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
      <Waterfall
        className="w-full"
        title="多步工具编排追踪"
        showControls
        status={status}
        data={status === "success" ? TRACE_SPANS : undefined}
        defaultExpanded={["turn-root"]}
        error="追踪服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本轮对话还没有调用记录", metaColumn: "负载" }}
      />
    </div>
  );
}
