"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { FoldersOverviewScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { FOLDERS_OVERVIEW_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function FoldersOverviewScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="文件夹总览数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <FoldersOverviewScreen
        status={status}
        data={status === "success" ? FOLDERS_OVERVIEW_SAMPLE_DATA : undefined}
        error="文件夹目录索引拉取失败，请检查工作区权限与网络连接。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
