"use client";

import { ExperimentCard, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { SIGNUP_EXPERIMENT_DATA } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function ExperimentCardStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[340px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <ExperimentCard
        title="注册主按钮文案实验"
        status={status}
        data={status === "success" ? SIGNUP_EXPERIMENT_DATA : undefined}
        defaultOpen
        trigger="click"
        error="实验指标拉取超时，请检查实验平台连接后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前尚未关联在线实验" }}
      />
    </div>
  );
}
