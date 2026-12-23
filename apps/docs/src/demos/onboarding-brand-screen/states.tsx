"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { OnboardingBrandScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ONBOARDING_BRAND_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function OnboardingBrandScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="品牌身份配置页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <OnboardingBrandScreen
        status={status}
        data={status === "success" ? ONBOARDING_BRAND_SAMPLE_DATA : undefined}
        error="网站品牌信息提取失败，请返回检查域名或重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
