"use client";

/**
 * 示例：DecisionInbox 的数据状态。计数行在各状态下保持可见，数据区域切换加载、空与错误视图。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { DecisionInbox, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DECISIONS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DecisionInboxStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <DecisionInbox
        className="w-full"
        status={status}
        data={status === "success" ? DECISIONS : []}
        error="决策队列暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onDecide={() => {}}
        labels={{ emptyHint: "智能体提出需要你拍板的问题时会出现在这里。" }}
      />
    </div>
  );
}
