"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { HandoffRelay, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_RELAY_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function HandoffRelayStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[460px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <HandoffRelay
        title="接力交接"
        task="总结二季度客户流失原因"
        status={status}
        data={status === "success" ? BASIC_RELAY_DATA : undefined}
        defaultTime={5100}
        autoPlay={false}
        error="接力回放服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "本次任务尚未产生智能体交接记录" }}
      />
    </div>
  );
}
