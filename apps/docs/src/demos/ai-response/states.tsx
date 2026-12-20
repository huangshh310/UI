"use client";

import { AiResponse, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_RESPONSE } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "生成失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiResponseStatesDemo() {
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
      <AiResponse
        model="Matt Pro 4"
        modelBadge="200K"
        status={status}
        data={status === "success" ? BASIC_RESPONSE : undefined}
        error="模型网关响应超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        onRegenerate={() => setStatus("loading")}
        labels={{ empty: "当前对话尚未收到助手回复" }}
      />
    </div>
  );
}
