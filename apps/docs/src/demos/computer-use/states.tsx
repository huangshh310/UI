"use client";

import { ComputerUse } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { STATIC_RUNNING_SAMPLE } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "加载失败" },
];

export default function ComputerUseStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[620px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {STATUS_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={status === item.id ? "primary" : "outline"}
            onClick={() => setStatus(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <ComputerUse
        data={status === "empty" ? undefined : STATIC_RUNNING_SAMPLE}
        status={status}
        error={status === "error" ? "远程浏览器视口流连接中断，请点击重试恢复会话。" : undefined}
        onRetry={() => setStatus("success")}
      >
        <div className="flex h-full flex-col items-center justify-center bg-card px-5 text-center">
          <p className="m-0 text-xs font-semibold text-foreground">星云工作室 · 初始化向导</p>
          <p className="mt-1 mb-0 text-[11px] text-muted-foreground">
            智能体正在按步骤填写基础工作区信息。
          </p>
        </div>
      </ComputerUse>
    </div>
  );
}
