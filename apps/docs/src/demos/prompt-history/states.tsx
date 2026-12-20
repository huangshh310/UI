"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { PromptHistory, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_TURNS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function PromptHistoryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[600px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <PromptHistory
        className="w-full"
        chat="发布公告邮件"
        status={status}
        data={status === "success" ? { turns: INITIAL_TURNS, head: "t5" } : undefined}
        error="无法加载对话版本树，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
