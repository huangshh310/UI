"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { DashboardShellBlock, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DASHBOARD_NAV_ITEMS, DASHBOARD_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function DashboardShellBlockStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="数据状态"
          value={status}
          onValueChange={(value) => {
            if (isStatus(value)) setStatus(value);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <DashboardShellBlock
        workspaceName="matt-ui Cloud"
        workspaceTier="Production"
        navItems={DASHBOARD_NAV_ITEMS}
        status={status}
        data={status === "success" ? DASHBOARD_SAMPLE_DATA : undefined}
        error="实例监控接口暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        onRefresh={() => setStatus("loading")}
        labels={{ empty: "当前分组下暂无服务实例" }}
      />
    </div>
  );
}
