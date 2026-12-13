"use client";

import { cn } from "@matt-ui/utils";
import { LayoutGroup, MotionConfig } from "motion/react";
import { useCallback, useEffect, useId, useRef } from "react";
import { SteerCompose, SteerQueue } from "./agent-steering.compose.js";
import { SteerHeader, SteerPlan } from "./agent-steering.plan.js";
import type { AgentSteeringProps, SteerStep } from "./agent-steering.types.js";
import { agentSteeringVariants, steerMotion } from "./agent-steering.variants.js";

function useSteerAnnouncements(steps: readonly SteerStep[], agent?: string) {
  const live = useRef<HTMLOutputElement>(null);
  const announce = useCallback((message: string) => {
    if (live.current) live.current.textContent = message;
  }, []);
  const previous = useRef<Set<string>>(null);
  useEffect(() => {
    const picked = new Set<string>(),
      added: string[] = [];
    for (const step of steps) {
      if (!step.notes) continue;
      for (const note of step.notes) {
        picked.add(note.id);
        if (previous.current && !previous.current.has(note.id))
          added.push(`${step.title}：${note.text}`);
      }
    }
    previous.current = picked;
    if (added.length) announce(`${agent ?? "智能体"}已采纳，${added.join("；")}`);
  }, [steps, agent, announce]);
  return { live, announce };
}
function useSteerProps({
  title,
  agent,
  steps,
  queue,
  status = "running",
  startedAt,
  onPause,
  onResume,
  onRemove,
  onQueue,
  onInterrupt,
  draft,
  onDraftChange,
  placeholder,
  className,
  ...props
}: AgentSteeringProps) {
  const { live, announce } = useSteerAnnouncements(steps, agent);
  const interrupt =
    onInterrupt &&
    ((text: string, id?: string) => {
      announce(`立即执行：${text}`);
      if (id === undefined) onInterrupt(text);
      else onInterrupt(text, id);
    });
  const enqueue =
    onQueue &&
    ((text: string) => {
      announce(`已加入下一步：${text}`);
      onQueue(text);
    });
  return {
    props,
    className,
    live,
    header: { title, agent, steps, status, startedAt, onPause, onResume },
    actions: { queue, status, onInterrupt: interrupt, onRemove },
    compose: { draft, onDraftChange, onQueue: enqueue, onInterrupt: interrupt, placeholder },
  };
}
export function AgentSteering(input: AgentSteeringProps) {
  const group = useId();
  const { props, className, live, header, actions, compose } = useSteerProps(input);
  return (
    <div {...props} data-slot="agent-steering" className={cn(agentSteeringVariants, className)}>
      <style>{steerMotion}</style>
      <div className="@max-[380px]:[--steer-pad:10px]">
        <SteerHeader {...header} />
        <MotionConfig reducedMotion="user">
          <LayoutGroup id={group}>
            <SteerPlan steps={header.steps} status={header.status} />
            <SteerQueue {...actions} />
            {header.status !== "done" && (compose.onQueue || compose.onInterrupt) && (
              <SteerCompose {...compose} />
            )}
          </LayoutGroup>
        </MotionConfig>
      </div>
      <output ref={live} aria-live="polite" className="sr-only" />
    </div>
  );
}
