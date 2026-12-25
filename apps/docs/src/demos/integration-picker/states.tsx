"use client";

import {
  DEFAULT_INTEGRATION_PICKER_DATA,
  IntegrationPicker,
  SegmentedControl,
} from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function IntegrationPickerStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[660px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <IntegrationPicker
        title="工作区集成目录"
        status={status}
        data={status === "success" ? DEFAULT_INTEGRATION_PICKER_DATA : undefined}
        error="集成目录接口连接超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前空间下暂无可接入的集成服务" }}
      />
    </div>
  );
}
