"use client";

import { MemoryGraph, type Memory, type MemoryTool } from "@matt-ui/ui";
import { CalendarClock, ClipboardList } from "lucide-react";
import { useState } from "react";

const agent = { id: "release", name: "发布助手", subtitle: "等待排期更新" };
const now = Date.UTC(2026, 10, 30, 8);
const date = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  timeZone: "Asia/Shanghai",
});
const tools: MemoryTool[] = [
  { id: "calendar", name: "发布日历", logo: <CalendarClock />, access: "只读", scope: "正式环境" },
  { id: "checklist", name: "验收清单", logo: <ClipboardList />, access: "只读", scope: "移动端" },
];
const original: Memory[] = [
  {
    id: "thu",
    text: "周四发布",
    source: "原定上线时间",
    via: "calendar",
    learned: now - 7 * 86_400_000,
    uses: 5,
  },
  { id: "check", text: "发布前一天完成验收", source: "来自验收清单", via: "checklist", uses: 8 },
];
const updated: Memory[] = [
  ...original,
  {
    id: "fri",
    text: "周五发布",
    source: "回归测试多安排一天",
    via: "calendar",
    replaces: "thu",
    related: ["check"],
    learned: now,
    uses: 0,
  },
];
const steps = [
  { label: "更新排期", memories: original, using: [], recalling: ["thu"] },
  { label: "查看验收安排", memories: updated, using: ["calendar"], recalling: [] },
  { label: "恢复原排期", memories: updated, using: ["checklist"], recalling: ["fri", "check"] },
] as const;

export function MemoryGraphLearning() {
  const [index, setIndex] = useState(0);
  const { label, ...step } = steps[index]!;
  return (
    <div className="mx-auto w-full min-w-0 max-w-[760px]">
      <MemoryGraph
        title="本周发布计划"
        agent={agent}
        tools={tools}
        now={now}
        formatDate={date.format}
        {...step}
      />
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          className="min-h-8 cursor-pointer rounded-lg bg-foreground px-3 text-xs text-card hover:bg-foreground/90 active:bg-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          onClick={() => setIndex((current) => (current + 1) % steps.length)}
        >
          {label}
        </button>
      </div>
    </div>
  );
}
