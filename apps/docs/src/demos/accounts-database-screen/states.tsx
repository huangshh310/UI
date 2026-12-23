"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AccountsDatabaseScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ACCOUNTS_DATABASE_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AccountsDatabaseScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="企业数据库数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AccountsDatabaseScreen
        status={status}
        data={status === "success" ? ACCOUNTS_DATABASE_SAMPLE_DATA : undefined}
        error="企业信号检索服务暂不可用，请检查数据源连接。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
