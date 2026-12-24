"use client";

import { TestimonialWall } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { TESTIMONIAL_WALL_SAMPLE_ITEMS } from "./data";

const STATES: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "成功" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "错误" },
];

export default function TestimonialWallStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 py-2">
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
      <TestimonialWall
        eyebrow="客户评价"
        title="深受产品与研发团队信赖"
        items={status === "empty" ? [] : TESTIMONIAL_WALL_SAMPLE_ITEMS.slice(0, 9)}
        columns={3}
        height={480}
        status={status}
        error="客户评价服务连接超时，请稍后重试。"
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
