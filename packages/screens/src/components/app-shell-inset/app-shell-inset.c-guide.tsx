"use client";

import { Check, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import { formatShellNumber } from "./app-shell-inset.a-model.js";
import type { AppShellGettingStarted, AppShellLabels } from "./app-shell-inset.types.js";
import { appShellSectionCardClass } from "./app-shell-inset.variants.js";

const DEFAULT_GUIDE_STEPS = [
  { id: "ws-name", label: "命名并确认工作区" },
  { id: "ws-invite", label: "邀请团队成员加入" },
  { id: "ws-app", label: "连接首个知识库或工具" },
  { id: "ws-chat", label: "发起首条智能体协作对话" },
] as const;

const GuideStepList = ({
  doneIds,
  onToggle,
}: {
  doneIds: readonly string[];
  onToggle: (id: string) => void;
}) => (
  <div className="mt-2.5 space-y-1 border-t border-border pt-2">
    {DEFAULT_GUIDE_STEPS.map((step) => {
      const done = doneIds.includes(step.id);
      return (
        <button
          key={step.id}
          type="button"
          aria-pressed={done}
          onClick={() => onToggle(step.id)}
          className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1.5 py-1 text-left text-xs transition-colors outline-none hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-3.5 shrink-0 items-center justify-center rounded-full",
              done
                ? "bg-primary text-primary-foreground"
                : "border border-muted-foreground/50 bg-transparent",
            )}
          >
            {done && <Check className="size-2.5" />}
          </span>
          <span className={done ? "text-muted-foreground line-through" : "text-foreground"}>
            {step.label}
          </span>
        </button>
      );
    })}
  </div>
);

const GettingStartedTrigger = ({
  card,
  expanded,
  percentText,
  computedPercent,
  labels,
  onToggle,
}: {
  card: AppShellGettingStarted;
  expanded: boolean;
  percentText: string;
  computedPercent: number;
  labels: AppShellLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    onClick={onToggle}
    className="box-border block w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <span className="flex items-center justify-between gap-2">
      <span className="truncate text-[13px] font-medium text-foreground">{card.title}</span>
      <ChevronRight
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-normal)",
          expanded && "rotate-90",
        )}
        aria-hidden="true"
      />
    </span>
    <span className="mt-0.5 block text-[11px] text-muted-foreground">
      <span>{labels.gettingStartedProgress(percentText)}</span>
      {card.statusText && <span className="ml-1 font-medium text-info">· {card.statusText}</span>}
    </span>
    <span className="mt-2 block h-[3px] w-full overflow-hidden rounded-full bg-secondary">
      <span
        className="block h-full rounded-full bg-signal transition-[width] duration-(--ui-duration-normal)"
        style={{ width: `${computedPercent}%` }}
      />
    </span>
  </button>
);

export const AppShellGettingStartedCard = ({
  card,
  labels,
  formatValue,
  onClick,
}: {
  card: AppShellGettingStarted;
  labels: AppShellLabels;
  formatValue?: (value: number) => string;
  onClick?: () => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const [doneIds, setDoneIds] = useState<readonly string[]>(() =>
    card.percent >= 25 ? [DEFAULT_GUIDE_STEPS[0].id] : [],
  );
  const computedPercent = expanded
    ? Math.round((doneIds.length / DEFAULT_GUIDE_STEPS.length) * 100)
    : Math.min(100, Math.max(0, Math.round(card.percent)));
  const percentText = `${formatShellNumber(computedPercent, formatValue)}%`;
  const toggleStep = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div
      data-slot="app-shell-getting-started"
      className={cn(appShellSectionCardClass, "px-3 py-2.5 transition-shadow hover:shadow-sm")}
    >
      <GettingStartedTrigger
        card={card}
        expanded={expanded}
        percentText={percentText}
        computedPercent={computedPercent}
        labels={labels}
        onToggle={() => {
          setExpanded((prev) => !prev);
          onClick?.();
        }}
      />
      {expanded && <GuideStepList doneIds={doneIds} onToggle={toggleStep} />}
    </div>
  );
};
