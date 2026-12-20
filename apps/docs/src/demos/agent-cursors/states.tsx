"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentCursors, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_CURSORS_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentCursorsStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[700px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentCursors
        className="w-full"
        title="旅行相册发布简报"
        status={status}
        data={status === "success" ? SAMPLE_CURSORS_DATA : undefined}
        error="文档协作通道已断开，请重试同步。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前文档还没有协作内容" }}
      />
    </div>
  );
}
