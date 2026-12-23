"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AssistantHomeScreen } from "@matt-ui/screens";
import { type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { ASSISTANT_HOME_SAMPLE_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空态" },
  { value: "error", label: "错误" },
  { value: "success", label: "成功" },
];

export default function AssistantHomeScreenStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-center">
        <SegmentedControl
          ariaLabel="助手首页数据状态"
          value={status}
          onValueChange={(value) => {
            if (STATUS_ITEMS.some((item) => item.value === value)) setStatus(value as DataStatus);
          }}
          items={STATUS_ITEMS}
        />
      </div>
      <AssistantHomeScreen
        status={status}
        data={status === "success" ? ASSISTANT_HOME_SAMPLE_DATA : undefined}
        error="无法加载模型列表与连接器配置，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
