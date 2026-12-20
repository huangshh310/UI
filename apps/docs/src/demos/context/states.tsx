"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { Context, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INLINE_CONTEXT_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ContextStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-md justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <Context
        variant="inline"
        title="上下文窗口"
        status={status}
        data={status === "success" ? INLINE_CONTEXT_DATA : undefined}
        error="获取上下文 Token 统计失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前会话暂无上下文占用记录" }}
      />
    </div>
  );
}
