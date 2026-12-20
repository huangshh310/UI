"use client";

import { AwaySummary, type AwayItem } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { DEMO_NOW, DEMO_SINCE, INITIAL_AWAY_ITEMS, RESOLVED_AWAY_DETAILS } from "./data";

export default function AwaySummaryBasic() {
  const [items, setItems] = useState<AwayItem[]>(INITIAL_AWAY_ITEMS);
  const [collapsed, setCollapsed] = useState(false);

  async function handleAction(id: string, item: AwayItem) {
    if (item.kind === "done") return;
    await new Promise((resolve) => setTimeout(resolve, 420));
    setItems((prev) =>
      prev.map((row) =>
        row.id === id
          ? { ...row, kind: "done", detail: RESOLVED_AWAY_DETAILS[id] ?? "已完成处理" }
          : row,
      ),
    );
  }

  function handleReset() {
    setItems(INITIAL_AWAY_ITEMS);
    setCollapsed(false);
  }

  const hasChanged =
    items.some((row, idx) => row.kind !== INITIAL_AWAY_ITEMS[idx]?.kind) || collapsed;

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <AwaySummary
        now={DEMO_NOW}
        data={{ since: DEMO_SINCE, items }}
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
