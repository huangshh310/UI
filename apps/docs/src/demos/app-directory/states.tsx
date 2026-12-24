"use client";

import { AppDirectory } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { APP_DIRECTORY_SAMPLE_DATA } from "./data";

const STATES: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "成功" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function AppDirectoryStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-4">
      <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-secondary/70 p-1">
        {STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={status === item.id}
            onClick={() => setStatus(item.id)}
            className={`cursor-pointer rounded-md border-0 px-2.5 py-1 text-xs font-medium transition-colors ${
              status === item.id
                ? "bg-card text-foreground shadow-xs"
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <AppDirectory
        data={status === "empty" ? { categories: [], apps: [] } : APP_DIRECTORY_SAMPLE_DATA}
        status={status}
        error="应用市场服务暂时不可用，请重试。"
        onRetry={() => setStatus("success")}
        label="应用集成目录（状态切换）"
      />
    </div>
  );
}
