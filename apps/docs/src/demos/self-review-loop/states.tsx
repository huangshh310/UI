"use client";

import { SegmentedControl, SelfReviewLoop } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { MIGRATION_ROUNDS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SelfReviewLoopStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[38rem] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <SelfReviewLoop
        title="索引变更自检"
        task="审核生产库索引变更脚本"
        threshold={8}
        maxRounds={3}
        status={status}
        data={status === "success" ? MIGRATION_ROUNDS : undefined}
        error="评审服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "代理尚未提交第一稿" }}
      />
    </div>
  );
}
