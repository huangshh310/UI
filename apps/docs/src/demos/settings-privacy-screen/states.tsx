"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { SettingsPrivacyScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SETTINGS_PRIVACY_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function SettingsPrivacyScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="隐私设置页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <SettingsPrivacyScreen
        status={status}
        data={status === "success" ? SETTINGS_PRIVACY_SAMPLE_DATA : undefined}
        error="隐私配置与活跃会话清单拉取失败，请重新验证身份后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
