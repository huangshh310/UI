"use client";

import { AwaySummary, type AwayItem } from "@matt-ui/ui";

const CLOCK_SINCE = new Date("2026-12-13T09:40:00");
const CLOCK_NOW = new Date("2026-12-13T11:54:00");

const CLOCK_ITEMS: AwayItem[] = [
  {
    id: "release",
    title: "生产灰度发布确认",
    kind: "needs-you",
    action: "查看完整变更并确认上线",
  },
  {
    id: "backup",
    title: "每日冷备归档完成",
    kind: "done",
    action: false,
  },
  {
    id: "lint",
    title: "依赖安全扫描",
    kind: "done",
    detail: "未发现高危漏洞",
  },
];

export function AwaySummaryClock() {
  return (
    <div className="mx-auto w-full max-w-[600px]">
      <AwaySummary since={CLOCK_SINCE} now={CLOCK_NOW} timeStyle="clock" items={CLOCK_ITEMS} />
    </div>
  );
}
