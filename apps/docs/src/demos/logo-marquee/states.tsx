"use client";

import { LogoMarquee } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { LOGO_MARQUEE_SAMPLE_LOGOS } from "./data";

const STATES: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "成功" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function LogoMarqueeStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-6 py-4">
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
      <LogoMarquee
        caption="以下研发与产品团队正在使用"
        logos={status === "empty" ? [] : LOGO_MARQUEE_SAMPLE_LOGOS}
        rows={2}
        speed={36}
        labels="beside"
        status={status}
        error="合作伙伴列表同步失败，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
