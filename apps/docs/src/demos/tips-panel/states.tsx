"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { TipsPanel, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_TIPS } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TipsPanelStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-2xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <TipsPanel
        className="w-full"
        title="上手提示状态"
        description="基于你的工作区配置推荐下一步动作。"
        status={status}
        data={status === "success" ? ONBOARDING_TIPS.slice(0, 3) : undefined}
        error="引导清单加载失败，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "全部上手步骤已清理完毕" }}
      />
    </div>
  );
}
