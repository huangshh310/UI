"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { HandoffSwimlanes, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { buildSwimlanesData } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const SAMPLE_DATA = buildSwimlanesData("waiting");

export default function HandoffSwimlanesStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <HandoffSwimlanes
        title="发布账单精度修复"
        status={status}
        data={status === "success" ? SAMPLE_DATA : undefined}
        error="泳道拓扑服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前工作流还没有泳道与任务节点" }}
      />
    </div>
  );
}
