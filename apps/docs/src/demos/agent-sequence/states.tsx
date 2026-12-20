"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentSequence, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_SEQUENCE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentSequenceStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[760px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentSequence
        className="w-full"
        title="修复结账页崩溃"
        status={status}
        data={status === "success" ? SAMPLE_SEQUENCE_DATA : undefined}
        error="时序追踪接口请求超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次执行尚未产生参与者与消息记录" }}
      />
    </div>
  );
}
