"use client";

import { SegmentedControl, WritingAssistant } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STATES_DEMO_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function WritingAssistantStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[26rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <WritingAssistant
        name="墨羽助手"
        tagline="你的嵌入式写作搭档"
        status={status}
        data={status === "success" ? STATES_DEMO_DATA : undefined}
        error="写作会话服务暂不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onSend={() => setStatus("success")}
        labels={{ empty: "当前文档还没有写作会话记录" }}
      />
    </div>
  );
}
