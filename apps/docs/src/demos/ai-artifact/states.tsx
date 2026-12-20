"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiArtifact, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SPLIT_SNIPPET } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AiArtifactStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="grid w-full max-w-3xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AiArtifact
        className="w-full"
        title="WeatherPill.tsx"
        defaultTab="code"
        status={status}
        data={status === "success" ? SPLIT_SNIPPET : undefined}
        error="产物生成中断，请重新生成。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "智能体还没有生成产物" }}
      />
    </div>
  );
}
