"use client";

import { LiveList, type LiveItem } from "@matt-ui/motion";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { TRIP_GROUPS, TRIP_INITIAL_ITEMS, TRIP_PEOPLE } from "./data";

const REMOTE_SNIPPETS: Array<Omit<LiveItem, "id" | "at">> = [
  { title: "带一套备用头灯电池", group: "gear", by: "ning" },
  { title: "准备野餐垫与垃圾收纳袋", group: "food", by: "tang" },
  { title: "下载离线山谷地形图", group: "gear", by: "ning" },
];

export default function LiveListControlledDemo() {
  const [items, setItems] = useState<LiveItem[]>(() => [...TRIP_INITIAL_ITEMS]);
  const seqRef = useRef(0);
  const packedCount = items.filter((item) => item.done).length;

  const pushRemoteItem = () => {
    const template = REMOTE_SNIPPETS[seqRef.current % REMOTE_SNIPPETS.length];
    if (!template) return;
    seqRef.current += 1;
    setItems((prev) => [
      ...prev,
      {
        ...template,
        id: `remote-trip-${seqRef.current}`,
        at: Date.now(),
      },
    ]);
  };

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-3">
      <div className="flex w-full max-w-[400px] items-center justify-between gap-2 text-xs text-muted-foreground">
        <span data-slot="controlled-summary" aria-live="polite">
          外部状态同步：已打包 {packedCount} / {items.length} 项
        </span>
        <button
          type="button"
          onClick={pushRemoteItem}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border/80 bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          模拟队友推送
        </button>
      </div>

      <LiveList
        title="周末露营清单"
        people={TRIP_PEOPLE}
        groups={TRIP_GROUPS}
        items={items}
        me="me"
        height={260}
        onItemsChange={setItems}
      />
    </div>
  );
}
