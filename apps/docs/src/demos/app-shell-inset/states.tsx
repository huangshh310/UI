"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AppShellInset } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AppShellInsetStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="应用外壳数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AppShellInset
        status={status}
        data={
          status === "success"
            ? APP_SHELL_SAMPLE_DATA
            : {
                workspace: APP_SHELL_SAMPLE_DATA.workspace,
                navItems: APP_SHELL_SAMPLE_DATA.navItems,
              }
        }
        error="工作区元数据拉取失败，请检查网络连接后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
