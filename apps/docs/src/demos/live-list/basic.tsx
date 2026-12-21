"use client";

import { LiveList, type LiveItem } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import {
  LAUNCH_GROUPS,
  LAUNCH_INITIAL_ITEMS,
  LAUNCH_PEOPLE,
  LAUNCH_REPLAY_STEPS,
  type LaunchReplayStep,
} from "./data";

const applyReplayStep = (prev: LiveItem[], step: LaunchReplayStep): LiveItem[] => {
  if (step.kind === "add") {
    if (prev.some((it) => it.id === step.item.id)) return prev;
    return [...prev, { ...step.item, at: Date.now() }];
  }
  return prev.map((it) => (it.id === step.id ? { ...it, done: true } : it));
};

const LaunchLiveListStage = () => {
  const [items, setItems] = useState<LiveItem[]>(() => [...LAUNCH_INITIAL_ITEMS]);

  useEffect(() => {
    const ids = LAUNCH_REPLAY_STEPS.map((step) =>
      setTimeout(() => setItems((prev) => applyReplayStep(prev, step)), step.delayMs),
    );
    return () => {
      for (const id of ids) clearTimeout(id);
    };
  }, []);

  return (
    <LiveList
      title="周五上线清单"
      people={LAUNCH_PEOPLE}
      groups={LAUNCH_GROUPS}
      items={items}
      me="me"
      onItemsChange={setItems}
    />
  );
};

export default function LiveListBasicDemo() {
  const [runKey, setRunKey] = useState(0);

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-3">
      <div className="flex w-full max-w-[400px] items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>悬停列表可体验阅读冻结；底部支持 # 分组补全。</span>
        <button
          type="button"
          onClick={() => setRunKey((prev) => prev + 1)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          重播协作
        </button>
      </div>

      <LaunchLiveListStage key={runKey} />
    </div>
  );
}
