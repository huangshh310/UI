"use client";

import { ContextWindow, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_CONTEXT_WINDOW_DATA } from "./data";

const STATUS_OPTIONS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

export default function ContextWindowStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-3">
      <fieldset
        aria-label="数据状态"
        className="m-0 flex flex-wrap justify-center gap-1.5 border-0 p-0"
      >
        {STATUS_OPTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={status === item.value}
            onClick={() => setStatus(item.value)}
            className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {item.label}
          </button>
        ))}
      </fieldset>
      <ContextWindow
        title="上下文窗口"
        model="claude-sonnet-5-5"
        status={status}
        data={status === "success" ? INITIAL_CONTEXT_WINDOW_DATA : undefined}
        error="无法连接上下文监控服务，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前会话尚未产生上下文占用" }}
      />
    </div>
  );
}
