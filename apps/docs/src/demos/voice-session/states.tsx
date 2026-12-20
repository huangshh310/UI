"use client";

import { SegmentedControl, VoiceSession } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_SESSION } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "连接失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function VoiceSessionStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[30rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <VoiceSession
        title="实时助手"
        subtitle="账单核对 · 24 kHz"
        status={status}
        data={status === "success" ? BASIC_SESSION : undefined}
        error="WebRTC 语音通道已断开，请尝试重新连接。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有进行中的语音会话" }}
      />
    </div>
  );
}
