"use client";

import { TurnCelebration, type TurnCelebrationVariant } from "@matt-ui/ui";
import { CircleCheck, ListChecks, Package, RotateCcw, Sparkles } from "lucide-react";
import { useId, useState } from "react";

const STEPS = [
  { id: "deps", label: "检查依赖" },
  { id: "tests", label: "运行测试" },
  { id: "build", label: "构建产物" },
  { id: "release", label: "发布版本" },
];

const MODES = [
  { id: "steps", label: "步骤", Icon: ListChecks },
  { id: "constellation", label: "星座", Icon: Sparkles },
] as const;

export default function TurnCelebrationBasicDemo() {
  const id = useId();
  const [turn, setTurn] = useState(() => ({
    variant: "constellation" as TurnCelebrationVariant,
    completedAt: Date.now(),
    count: 0,
  }));
  const replay = (variant: TurnCelebrationVariant) => {
    setTurn({ variant, completedAt: Date.now(), count: turn.count + 1 });
  };

  return (
    <fieldset
      aria-label="发布流程预览"
      className="@container w-full max-w-lg min-w-0 rounded-2xl border border-solid border-border bg-card text-card-foreground shadow-sm"
    >
      <div className="flex items-center gap-2 px-4 pt-4 @sm:px-6 @sm:pt-5">
        <Package aria-hidden="true" className="size-4 text-muted-foreground" />
        <span className="text-sm font-semibold">版本发布</span>
        <span className="font-mono text-xs text-muted-foreground">v2.4.0</span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-3.5" />
          已完成
        </span>
      </div>
      <div className="grid min-h-56 items-center px-2 py-5 @xs:min-h-52 @sm:px-5">
        <TurnCelebration
          key={turn.count}
          turnId={`${id}-${turn.count}`}
          completedAt={turn.completedAt}
          steps={STEPS}
          variant={turn.variant}
        />
      </div>
      <PlaybackControls active={turn.variant} replay={replay} />
    </fieldset>
  );
}

const PlaybackControls = ({
  active,
  replay,
}: {
  active: TurnCelebrationVariant;
  replay: (variant: TurnCelebrationVariant) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-solid border-border px-3 py-3 @sm:px-5">
    <fieldset aria-label="动画样式" className="inline-flex rounded-lg bg-muted p-0.5">
      {MODES.map(({ id: variant, label, Icon }) => (
        <button
          key={variant}
          type="button"
          aria-pressed={variant === active}
          onClick={() => replay(variant)}
          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${variant === active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Icon aria-hidden="true" className="hidden size-3.5 @xs:block" />
          {label}
        </button>
      ))}
    </fieldset>
    <button
      type="button"
      onClick={() => replay(active)}
      className="group/replay inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95"
    >
      <RotateCcw
        aria-hidden="true"
        className="size-3.5 motion-safe:transition-transform motion-safe:group-hover/replay:-rotate-45"
      />
      重播
    </button>
  </div>
);
