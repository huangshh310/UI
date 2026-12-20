"use client";

import { AgentLoop, SegmentedControl } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { DEV_LOOP_DATA } from "./data";
import { GitHubLogo } from "./marks";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentLoopStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[860px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentLoop
        title="循环状态示例"
        subtitle="shop · feat/coupons"
        logo={<GitHubLogo />}
        status={status}
        data={status === "success" ? DEV_LOOP_DATA : undefined}
        error="无法连接运行协调服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前分支尚无运行循环记录" }}
      />
    </div>
  );
}
