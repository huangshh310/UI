"use client";

import { TurnCelebration, type TurnCelebrationVariant } from "@matt-ui/ui";
import { ChevronDown, Play } from "lucide-react";
import { useId, useState } from "react";

const PLAN = [
  { id: "read", label: "读取变更" },
  { id: "review", label: "审查代码" },
  { id: "report", label: "整理意见" },
];

export default function TurnCelebrationInteractiveDemo() {
  const id = useId();
  const [turn, setTurn] = useState({ count: 0, completedAt: 0 });
  const [variant, setVariant] = useState<TurnCelebrationVariant>("steps");
  const [collapsed, setCollapsed] = useState(false);

  const finish = () => {
    setTurn({ count: turn.count + 1, completedAt: Date.now() });
    setCollapsed(false);
  };

  return (
    <div className="w-full max-w-lg rounded-2xl border border-solid border-border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold">代码审查</span>
        <output className="text-xs text-muted-foreground">
          {turn.count ? `第 ${turn.count} 回合已完成` : "等待完成"}
        </output>
      </div>
      {turn.count > 0 && !collapsed && (
        <TurnCelebration
          key={`${turn.count}-${variant}`}
          turnId={`${id}-${turn.count}`}
          completedAt={turn.completedAt}
          steps={PLAN}
          variant={variant}
          className="my-8"
        />
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-solid border-border pt-3 text-xs font-medium">
        <button
          type="button"
          onClick={finish}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-safe:active:scale-95"
        >
          <Play aria-hidden="true" className="size-3.5" />
          {turn.count ? "完成下一回合" : "完成回合"}
        </button>
        <button
          type="button"
          onClick={() => setVariant(variant === "steps" ? "constellation" : "steps")}
          className="h-8 cursor-pointer rounded-lg px-2 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {variant === "steps" ? "切换到星座" : "切换到步骤"}
        </button>
        {turn.count > 0 && (
          <CollapseButton collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        )}
      </div>
    </div>
  );
}

const CollapseButton = ({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) => (
  <button
    type="button"
    aria-expanded={!collapsed}
    onClick={onToggle}
    className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
  >
    {collapsed ? "展开" : "收起"}
    <ChevronDown aria-hidden="true" className={collapsed ? "size-3.5" : "size-3.5 rotate-180"} />
  </button>
);
