"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AiChatConnectionScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CONNECTION_SCREEN_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AiChatConnectionScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="连接诊断页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AiChatConnectionScreen
        status={status}
        data={status === "success" ? CONNECTION_SCREEN_SAMPLE_DATA : undefined}
        error="连接器诊断记录拉取失败，请检查代理与凭据状态后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
