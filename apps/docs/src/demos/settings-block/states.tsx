"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { SettingsBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_SETTINGS_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function SettingsBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <SettingsBlock
        title="工作区偏好设置"
        description="区域与成员数据加载期间，标题保持可见。"
        status={status}
        data={status === "success" ? WORKSPACE_SETTINGS_DATA : undefined}
        defaultValue={{ region: "ap-northeast-1" }}
        error="设置服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onSave={() => {}}
        labels={{ empty: "当前工作区还没有可用区域" }}
      />
    </div>
  );
}
