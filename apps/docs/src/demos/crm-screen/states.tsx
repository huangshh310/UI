"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { CrmScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CRM_SCREEN_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function CrmScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="客户工作台数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <CrmScreen
        status={status}
        data={status === "success" ? CRM_SCREEN_SAMPLE_DATA : undefined}
        error="客户管道接口请求超时，请检查网络后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
