"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { SettingsProfileScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SETTINGS_PROFILE_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function SettingsProfileScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="个人资料设置页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <SettingsProfileScreen
        status={status}
        data={status === "success" ? SETTINGS_PROFILE_SAMPLE_DATA : undefined}
        error="个人资料与时区偏好加载失败，请刷新后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
