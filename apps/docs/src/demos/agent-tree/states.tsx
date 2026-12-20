"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AgentTree, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { STATIC_TREE } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function AgentTreeStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");
  return (
    <div className="mx-auto grid w-full max-w-4xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AgentTree
        title="发布编排树"
        status={status}
        data={status === "success" ? STATIC_TREE : undefined}
        error="无法连接编排服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前没有正在运行的代理树" }}
      />
    </div>
  );
}
