"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CitedAnswer, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_ANSWER_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function CitedAnswerStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[440px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <CitedAnswer
        title="HTTP 缓存机制检索"
        status={status}
        data={status === "success" ? BASIC_ANSWER_DATA : undefined}
        error="检索服务暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前问题尚未匹配到引用来源" }}
      />
    </div>
  );
}
