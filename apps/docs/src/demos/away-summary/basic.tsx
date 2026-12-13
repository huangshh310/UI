"use client";

import { AwaySummary, type AwayItem } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

const DEMO_NOW = new Date("2026-12-13T11:54:00Z");
const DEMO_SINCE = new Date("2026-12-13T09:40:00Z");

const INITIAL_ITEMS: AwayItem[] = [
  {
    id: "ingest",
    title: "数据接入管道",
    kind: "needs-you",
    detail: "等待确认：使用 Kafka 还是 SQS？",
  },
  {
    id: "weekly",
    title: "周报发送",
    kind: "needs-you",
    detail: "等待确认：仅发给负责人还是同步全员？",
  },
  {
    id: "billing",
    title: "账单同步",
    kind: "failed",
    detail: "失败：处理 1,284 张发票后触发 Stripe 限流",
  },
  {
    id: "auth",
    title: "鉴权模块重构",
    kind: "done",
    detail: "已提交 PR #482 · 预发环境运行中",
  },
  {
    id: "usage",
    title: "用量统计页",
    kind: "done",
    detail: "已发布至生产环境",
  },
  {
    id: "eval-docs",
    title: "评测套件文档",
    kind: "done",
    detail: "已更新 14 篇接口说明",
  },
  {
    id: "load-test",
    title: "峰值压测",
    kind: "done",
    detail: "通过每分钟 2 万事件吞吐校验",
  },
  {
    id: "flaky",
    title: "不稳定用例治理",
    kind: "done",
    detail: "已隔离结算模块 3 条偶发失败用例",
  },
];

const RESOLVED_DETAILS: Record<string, string> = {
  ingest: "已回复：选用 Kafka · 正在部署至预发环境",
  weekly: "已回复：发送给全员 · 已排队推送",
  billing: "已重试 · 全部 3,900 张发票同步完成",
};

export function AwaySummaryBasic() {
  const [items, setItems] = useState<AwayItem[]>(INITIAL_ITEMS);
  const [collapsed, setCollapsed] = useState(false);

  async function handleAction(id: string, item: AwayItem) {
    if (item.kind === "done") return;
    await new Promise((resolve) => setTimeout(resolve, 420));
    setItems((prev) =>
      prev.map((row) =>
        row.id === id
          ? { ...row, kind: "done", detail: RESOLVED_DETAILS[id] ?? "已完成处理" }
          : row,
      ),
    );
  }

  function handleReset() {
    setItems(INITIAL_ITEMS);
    setCollapsed(false);
  }

  const hasChanged = items.some((row, idx) => row.kind !== INITIAL_ITEMS[idx]?.kind) || collapsed;

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <AwaySummary
        since={DEMO_SINCE}
        now={DEMO_NOW}
        items={items}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        onAction={handleAction}
      />
      {hasChanged ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>重置示例</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
