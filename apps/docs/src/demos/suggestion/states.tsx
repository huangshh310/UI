"use client";

/**
 * 示例：Suggestions 数据状态——加载、空、错误与成功切换。
 */
import { SegmentedControl } from "@matt-ui/motion";
import { Suggestions, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STARTER_SUGGESTIONS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SuggestionStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <Suggestions
        variant="cards"
        status={status}
        data={status === "success" ? STARTER_SUGGESTIONS : undefined}
        error="建议服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前会话还没有可推荐的话题" }}
      />
    </div>
  );
}
