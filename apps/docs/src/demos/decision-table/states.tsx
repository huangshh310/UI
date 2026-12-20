"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { DecisionTable, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { REFUND_AGENT, REFUND_INPUTS, REFUND_OUTPUTS, REFUND_REQUESTS, REFUND_RULES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DecisionTableStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[756px] flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <DecisionTable
        name="Refund approval"
        version="v3"
        hitPolicy="F"
        agent={REFUND_AGENT}
        status={status}
        data={
          status === "success"
            ? {
                inputs: REFUND_INPUTS,
                outputs: REFUND_OUTPUTS,
                rules: REFUND_RULES,
                request: REFUND_REQUESTS[0],
              }
            : undefined
        }
        error="决策引擎拉取规则集超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        pace={0}
        labels={{ empty: "当前策略下尚未配置任何规则" }}
      />
    </div>
  );
}
