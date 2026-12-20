"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CollaborationStream, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STATIC_STREAM_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CollaborationStreamStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[640px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CollaborationStream
        title="发布协作流"
        live
        status={status}
        data={status === "success" ? STATIC_STREAM_DATA : undefined}
        error="无法拉取协作会话流，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前协作会话还没有消息" }}
      />
    </div>
  );
}
