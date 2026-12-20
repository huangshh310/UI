"use client";

import { ResponseStream, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CLASSIC_RESPONSE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ResponseStreamStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[32.5rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ResponseStream
        agent={{ id: "builder", name: "Builder" }}
        status={status}
        data={status === "success" ? CLASSIC_RESPONSE_DATA : undefined}
        error="无法连接回答流服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        onCopy={() => {}}
        labels={{ empty: "等待发起新的问答回合" }}
      />
    </div>
  );
}
