"use client";

/**
 * 示例：受控 ReactionBar。激活项与计数都由使用者持有，
 * onReact 中先乐观更新本地状态，再交给业务接口提交。
 */
import { ReactionBar, type ReactionBarItem } from "@matt-ui/ui";
import { useState } from "react";
import { ANSWER_REACTIONS } from "./data";

const applyReaction = (items: ReactionBarItem[], id: string, active: boolean) =>
  items.map((item) =>
    item.id === id && item.count !== undefined
      ? { ...item, count: Math.max(0, item.count + (active ? 1 : -1)) }
      : item,
  );

export default function ReactionBarControlledDemo() {
  const [reactions, setReactions] = useState(ANSWER_REACTIONS);
  const [activeIds, setActiveIds] = useState<string[]>(["comment"]);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-card p-4">
      <ReactionBar
        reactions={reactions}
        activeIds={activeIds}
        onReact={(id, active) => {
          setActiveIds((prev) => (active ? [...prev, id] : prev.filter((item) => item !== id)));
          setReactions((prev) => applyReaction(prev, id, active));
        }}
      />
      <span className="font-mono text-xs text-muted-foreground">
        activeIds = [{activeIds.join(", ")}]
      </span>
    </div>
  );
}
