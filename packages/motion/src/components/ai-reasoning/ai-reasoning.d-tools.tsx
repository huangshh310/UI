"use client";

import { cn } from "@matt-ui/utils";
import { Check, FileText, Globe, Pencil, Search, Terminal, Wrench, X } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import {
  ReasoningCollapsePanel,
  ReasoningDoneLabel,
  ReasoningShimmerSpan,
  ReasoningSwapText,
  ReasoningTriggerButton,
} from "./ai-reasoning.b-primitives.js";
import type {
  AiReasoningLabels,
  AiReasoningPhase,
  AiReasoningStep,
  AiReasoningStepStatus,
  AiReasoningToolIcon,
} from "./ai-reasoning.types.js";
import { REASONING_EASE } from "./ai-reasoning.variants.js";

function ToolGlyph({ icon }: { icon?: AiReasoningToolIcon }) {
  const cls = "size-3.5 shrink-0 text-muted-foreground";
  switch (icon) {
    case "search":
      return <Search aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "read":
      return <FileText aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "terminal":
      return <Terminal aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "edit":
      return <Pencil aria-hidden="true" strokeWidth={1.45} className={cls} />;
    case "globe":
      return <Globe aria-hidden="true" strokeWidth={1.45} className={cls} />;
    default:
      return <Wrench aria-hidden="true" strokeWidth={1.45} className={cls} />;
  }
}

function ToolStatusMark({ status, reduced }: { status: AiReasoningStepStatus; reduced: boolean }) {
  if (status === "running") {
    return <span aria-hidden="true" className="inline-flex size-3.5 shrink-0" />;
  }
  const Icon = status === "failed" ? X : Check;
  return (
    <motion.span
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, scale: 0.6, filter: "blur(2px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center",
        status === "failed" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      <Icon strokeWidth={1.6} className="size-3.5" />
    </motion.span>
  );
}

function ToolRailConnectors({ isFirst, isLast }: { isFirst: boolean; isLast: boolean }) {
  return (
    <>
      {!isFirst && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-[7.5px] h-1 w-px bg-border/85"
        />
      )}
      {!isLast && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[7.5px] h-1 w-px bg-border/85"
        />
      )}
    </>
  );
}

function ToolStepDetail({
  detailText,
  status,
  reduced,
}: {
  detailText?: string;
  status: AiReasoningStepStatus;
  reduced: boolean;
}) {
  if (!detailText) return null;
  return (
    <ReasoningSwapText swapKey={`${status}:${detailText}`} reduced={reduced} className="min-w-0">
      <span
        className={cn(
          "truncate font-normal",
          status === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {detailText}
      </span>
    </ReasoningSwapText>
  );
}

function formatToolDuration(step: AiReasoningStep, running: boolean, liveMs: number) {
  if (running) return `${(liveMs / 1000).toFixed(1)}s`;
  if (step.duration) return step.duration;
  if (step.durationMs !== undefined) return `${(step.durationMs / 1000).toFixed(1)}s`;
  return "";
}

interface ToolRowProps {
  step: AiReasoningStep;
  status: AiReasoningStepStatus;
  liveMs: number;
  isFirst: boolean;
  isLast: boolean;
  reduced: boolean;
}

function ToolTimelineRow({ step, status, liveMs, isFirst, isLast, reduced }: ToolRowProps) {
  const running = status === "running";
  const detailText = running ? (step.runningDetail ?? step.tag) : (step.detail ?? step.tag);
  const timeText = formatToolDuration(step, running, liveMs);

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
      data-slot="ai-reasoning-tool-step"
      data-status={status}
      className="m-0 overflow-hidden p-0"
    >
      <div className="relative flex h-7 items-center gap-2 text-[13px] leading-[18px] tracking-[-0.005em]">
        <ToolRailConnectors isFirst={isFirst} isLast={isLast} />
        <span className="inline-flex w-4 shrink-0 items-center justify-center">
          <ToolGlyph icon={step.icon} />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <ReasoningShimmerSpan
            text={step.title}
            active={running}
            reduced={reduced}
            className="shrink-0 font-normal text-foreground/80"
          />
          <ToolStepDetail detailText={detailText} status={status} reduced={reduced} />
        </span>
        {timeText && (
          <span className="min-w-[30px] shrink-0 text-right text-xs leading-[18px] text-muted-foreground tabular-nums">
            {timeText}
          </span>
        )}
        <ToolStatusMark status={status} reduced={reduced} />
      </div>
    </motion.li>
  );
}

export interface ToolsViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
  activeIndex: number;
  liveMs: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

function resolveStepStatus(
  step: AiReasoningStep,
  idx: number,
  activeIndex: number,
): AiReasoningStepStatus {
  if (idx === activeIndex) return "running";
  if (idx < activeIndex) return step.status === "failed" ? "failed" : "done";
  return step.status ?? "done";
}

function ToolsHeaderLabel(p: ToolsViewProps & { isThinking: boolean }) {
  if (p.isThinking) {
    return (
      <ReasoningShimmerSpan
        text={p.title ?? p.labels.toolsWorking}
        active
        reduced={p.reduced}
        className="font-medium text-muted-foreground"
      />
    );
  }
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);
  return (
    <ReasoningDoneLabel
      title={p.title}
      verb={p.labels.toolsUsedVerb(p.steps.length)}
      suffix={durLabel}
    />
  );
}

/** Variant 2 (tools): 工具调用时间线 */
export function AiReasoningToolsView(p: ToolsViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = isThinking || p.expanded;
  const shown = p.steps.slice(0, p.visibleCount);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          <ToolsHeaderLabel {...p} isThinking={isThinking} />
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && shown.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ol
          aria-label={p.labels.toolsRegionAria}
          data-slot="ai-reasoning-tools"
          className="m-0 mt-1.5 flex list-none flex-col p-0"
        >
          {shown.map((step, idx) => (
            <ToolTimelineRow
              key={step.id}
              step={step}
              status={resolveStepStatus(step, idx, p.activeIndex)}
              liveMs={p.liveMs}
              isFirst={idx === 0}
              isLast={idx === shown.length - 1}
              reduced={p.reduced}
            />
          ))}
        </ol>
      </ReasoningCollapsePanel>
    </div>
  );
}
