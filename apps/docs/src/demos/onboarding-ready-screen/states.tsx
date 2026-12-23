"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { OnboardingReadyScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_READY_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function OnboardingReadyScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="上线就绪页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <OnboardingReadyScreen
        status={status}
        data={status === "success" ? ONBOARDING_READY_SAMPLE_DATA : undefined}
        error="配置摘要与上线前自检状态获取失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
