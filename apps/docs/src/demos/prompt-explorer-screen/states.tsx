"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { PromptExplorerScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { PROMPT_EXPLORER_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function PromptExplorerScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="提示词洞察页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <PromptExplorerScreen
        status={status}
        data={status === "success" ? PROMPT_EXPLORER_SAMPLE_DATA : undefined}
        error="提示词搜索量与月度趋势数据加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
