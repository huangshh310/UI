"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { MemoryGraph, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_AGENT, BASIC_MEMORIES, BASIC_TOOLS, DEMO_NOW } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const SUCCESS_DATA = {
  agent: BASIC_AGENT,
  memories: BASIC_MEMORIES.slice(0, 3),
  tools: BASIC_TOOLS.slice(0, 3),
};

export default function MemoryGraphStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto grid w-full max-w-[760px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <MemoryGraph
        className="w-full"
        title="个人助手的记忆与工具"
        now={DEMO_NOW}
        status={status}
        data={status === "success" ? SUCCESS_DATA : undefined}
        error="无法连接记忆索引服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "该智能体尚未建立任何记忆与工具连接" }}
      />
    </div>
  );
}
