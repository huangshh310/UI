"use client";

import { AgentLedger, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_LEDGER_ENTRIES, LEDGER_BASE_TIME } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentLedgerStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[680px] justify-items-center gap-4">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentLedger
        title="账簿状态示例"
        agent="发布助手"
        status={status}
        data={status === "success" ? DEMO_LEDGER_ENTRIES.slice(0, 4) : undefined}
        now={LEDGER_BASE_TIME}
        error="变更账簿接口暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        onUndo={() => {}}
        onRedo={() => {}}
        labels={{ empty: "本次任务尚未写入任何外部系统变更" }}
      />
    </div>
  );
}
