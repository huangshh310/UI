"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CommentThread, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DISCUSSION } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CommentThreadStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full min-w-0 max-w-[420px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CommentThread
        title="定价页文案"
        status={status}
        data={status === "success" ? DISCUSSION : []}
        error="评论服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onClose={() => setStatus("loading")}
      />
    </div>
  );
}
