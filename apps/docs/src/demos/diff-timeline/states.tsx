"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { DiffTimeline, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DIFF_AGENT, DIFF_RUN_DURATION, DIFF_SAMPLE_EDITS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DiffTimelineStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[580px] flex-col gap-3">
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
      <DiffTimeline
        agent={DIFF_AGENT}
        context="PR #214"
        duration={DIFF_RUN_DURATION}
        status={status}
        data={status === "success" ? { edits: DIFF_SAMPLE_EDITS } : undefined}
        error="代码变更流连接中断，请点击重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次运行尚未产生任何文件编辑" }}
      />
    </div>
  );
}
