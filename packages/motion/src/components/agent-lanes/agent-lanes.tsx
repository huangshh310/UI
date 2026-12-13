"use client";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { laneDuration, laneModel, type LaneAnswer, type LaneModel } from "./agent-lanes.model.js";
import { LaneTimeline } from "./agent-lanes.timeline.js";
import type { AgentLanesProps, LaneTask } from "./agent-lanes.types.js";
import { laneShell } from "./agent-lanes.variants.js";
function useLaneTime(now: number | undefined) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? time;
}
function LaneHeader({ title, model, span }: { title: string; model: LaneModel; span: number }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-1 border-0 border-b border-solid border-border px-3 py-2 @min-[520px]/lanes:px-4">
      <span className="inline-flex items-center gap-2 text-[13px] font-medium">
        <Sparkles size={14} aria-hidden className="text-(--lane-blue)" />
        {title}
      </span>
      {model.running > 0 && (
        <span className="hidden items-center gap-1.5 text-muted-foreground @min-[390px]/lanes:inline-flex">
          <span className="size-1.5 rounded-full bg-(--lane-blue)" />
          {model.running} 个运行中
        </span>
      )}
      <output aria-live="polite" className="inline-flex items-center gap-1.5 text-warning">
        {model.waiting > 0 ? (
          <>
            <span className="size-1.5 rounded-full bg-warning" />
            {model.waiting} 个待确认
          </>
        ) : (
          <span className="sr-only">没有待确认任务</span>
        )}
      </output>
      <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
        近 {laneDuration(span)}
      </span>
    </div>
  );
}
export function AgentLanes({
  agents,
  tasks,
  title = "智能体",
  span = 1800000,
  now,
  onOpen,
  onApprove,
  onReject,
  className,
  ...props
}: AgentLanesProps) {
  const clock = useLaneTime(now);
  const windowMs = Math.max(1, span);
  const [answers, setAnswers] = useState(() => new Map<string, LaneAnswer>());
  const model = useMemo(
    () => laneModel(agents, tasks, answers, clock, windowMs),
    [agents, tasks, answers, clock, windowMs],
  );
  function decide(task: LaneTask, approved: boolean) {
    const handler = approved ? onApprove : onReject;
    if (handler) {
      handler(task);
      return;
    }
    setAnswers((old) => new Map(old).set(task.id, { start: task.start, approved, at: clock }));
  }
  return (
    <section {...props} data-slot="agent-lanes" className={cn(laneShell, className)}>
      <LaneHeader title={title} model={model} span={windowMs} />
      <LaneTimeline model={model} span={windowMs} actions={{ decide, onOpen }} />
    </section>
  );
}
