"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { SettingsSecurityScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SETTINGS_SECURITY_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function SettingsSecurityScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="安全与访问控制页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <SettingsSecurityScreen
        status={status}
        data={status === "success" ? SETTINGS_SECURITY_SAMPLE_DATA : undefined}
        error="安全与访问策略拉取失败，请检查网络连接后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
