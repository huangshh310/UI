"use client";

import { SegmentedControl, ThreatModel } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { CI_SANDBOX_THREAT_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ThreatModelStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-3">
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
      <ThreatModel
        title="信任边界扫描结果"
        status={status}
        data={status === "success" ? CI_SANDBOX_THREAT_DATA : undefined}
        error="威胁扫描引擎暂未返回拓扑数据，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前项目尚未配置信任边界规则" }}
      />
    </div>
  );
}
