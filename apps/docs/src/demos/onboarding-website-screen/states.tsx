"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { OnboardingWebsiteScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_WEBSITE_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function OnboardingWebsiteScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="知识来源配置页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <OnboardingWebsiteScreen
        status={status}
        data={status === "success" ? ONBOARDING_WEBSITE_SAMPLE_DATA : undefined}
        error="站点抓取索引表同步失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
