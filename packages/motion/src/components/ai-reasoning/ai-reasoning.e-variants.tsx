"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { safeExternalHref } from "./ai-reasoning.a-hooks.js";
import {
  ReasoningCollapsePanel,
  ReasoningDoneLabel,
  ReasoningRollingNumber,
  ReasoningShimmerSpan,
  ReasoningSwapText,
  ReasoningTraceList,
  ReasoningTriggerButton,
} from "./ai-reasoning.b-primitives.js";
import type { AiReasoningLabels, AiReasoningPhase, AiReasoningStep } from "./ai-reasoning.types.js";
import { REASONING_EASE, REASONING_FOCUS_RING } from "./ai-reasoning.variants.js";

const CRESCENT_MASK: CSSProperties = {
  maskImage: "radial-gradient(circle at 20px 50%, transparent 9px, black 9.5px)",
  WebkitMaskImage: "radial-gradient(circle at 20px 50%, transparent 9px, black 9.5px)",
};

const MAX_SOURCE_TILES = 4;

function resolveSourceGlyph(step: AiReasoningStep) {
  if (step.badge) return step.badge.slice(0, 1).toUpperCase();
  const host = step.domain ?? step.title;
  return (
    host
      .replace(/^www\./, "")
      .slice(0, 1)
      .toUpperCase() || "•"
  );
}

function SourceCircleTile({
  step,
  cutout,
  reduced,
}: {
  step: AiReasoningStep;
  cutout?: boolean;
  reduced: boolean;
}) {
  return (
    <motion.span
      initial={reduced ? false : { opacity: 0, scale: 0.6, filter: "blur(2px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: REASONING_EASE }}
      style={cutout ? CRESCENT_MASK : undefined}
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-solid border-border/80 bg-card text-[9px] leading-none font-semibold text-muted-foreground"
    >
      {resolveSourceGlyph(step)}
    </motion.span>
  );
}

function SourceTileStack({
  sources,
  reduced,
}: {
  sources: readonly AiReasoningStep[];
  reduced: boolean;
}) {
  if (sources.length === 0) return null;
  const shown = sources.slice(0, MAX_SOURCE_TILES);
  const overflow = Math.max(0, sources.length - MAX_SOURCE_TILES);

  return (
    <span
      aria-hidden="true"
      data-slot="ai-reasoning-source-tiles"
      className="inline-flex shrink-0 items-center"
    >
      {shown.map((src, idx) => {
        const hasFollowing = idx < shown.length - 1 || overflow > 0;
        return (
          <span key={src.id} className={cn("inline-flex", hasFollowing && "-mr-1")}>
            <SourceCircleTile step={src} cutout={hasFollowing} reduced={reduced} />
          </span>
        );
      })}
      {overflow > 0 && (
        <motion.span
          initial={reduced ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.22, ease: REASONING_EASE }}
          className="inline-flex h-4 items-center rounded-full bg-secondary px-1.5 text-[10.5px] leading-none font-medium text-muted-foreground tabular-nums"
        >
          +<ReasoningRollingNumber value={overflow} reduced={reduced} />
        </motion.span>
      )}
    </span>
  );
}

function SourceListRow({ step, reduced }: { step: AiReasoningStep; reduced: boolean }) {
  const safeHref = safeExternalHref(step.href);
  const rowClass = cn(
    "flex h-7 items-center gap-2 rounded-md px-1.5 text-[13px] leading-[18px] tracking-[-0.005em] no-underline transition-colors duration-(--ui-duration-fast) hover:bg-muted/60",
    REASONING_FOCUS_RING,
  );
  const content = (
    <>
      <SourceCircleTile step={step} reduced={reduced} />
      <span className="min-w-0 flex-1 truncate font-normal text-foreground/80">{step.title}</span>
      {step.domain && (
        <span className="shrink-0 text-xs leading-[18px] text-muted-foreground">{step.domain}</span>
      )}
    </>
  );

  return (
    <li className="m-0 p-0">
      {safeHref ? (
        <a href={safeHref} target="_blank" rel="noopener noreferrer" className={rowClass}>
          {content}
        </a>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
    </li>
  );
}

export interface TickerViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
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

/** Variant 3 (ticker): 单行步骤轮播，完成后折叠为可展开轨迹 */
export function AiReasoningTickerView(p: TickerViewProps) {
  const isThinking = p.phase === "thinking";
  const current = p.steps[Math.max(0, Math.min(p.visibleCount - 1, p.steps.length - 1))];
  const isOpen = !isThinking && p.expanded;
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText
          swapKey={isThinking ? (current?.id ?? "thinking") : "done"}
          reduced={p.reduced}
          className="min-w-0"
        >
          {isThinking ? (
            <ReasoningShimmerSpan
              text={current?.title ?? p.labels.streamThinking}
              active
              reduced={p.reduced}
              className="truncate font-medium text-muted-foreground"
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.thoughtVerb} suffix={durLabel} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ReasoningTraceList steps={p.steps} ariaLabel={p.labels.traceRegionAria} />
      </ReasoningCollapsePanel>
    </div>
  );
}

export interface TimerViewProps {
  steps: readonly AiReasoningStep[];
  elapsedSeconds: number;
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

function TimerActiveLabel({
  text,
  elapsedSeconds,
  reduced,
}: {
  text: ReactNode;
  elapsedSeconds: number;
  reduced: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <ReasoningShimmerSpan
        text={text}
        active
        reduced={reduced}
        className="font-medium text-muted-foreground"
      />
      {elapsedSeconds > 0 && (
        <span className="inline-flex items-baseline gap-0.5 font-normal text-muted-foreground tabular-nums">
          <ReasoningRollingNumber value={elapsedSeconds} reduced={reduced} />
          <span>秒</span>
        </span>
      )}
    </span>
  );
}

/** Variant 4 (timer): 实时整数秒滚动计时器，完成后折叠为可展开轨迹 */
export function AiReasoningTimerView(p: TimerViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = !isThinking && p.expanded;
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          {isThinking ? (
            <TimerActiveLabel
              text={p.title ?? p.labels.timerThinking}
              elapsedSeconds={p.elapsedSeconds}
              reduced={p.reduced}
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.thoughtVerb} suffix={durLabel} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ReasoningTraceList steps={p.steps} ariaLabel={p.labels.traceRegionAria} />
      </ReasoningCollapsePanel>
    </div>
  );
}

export interface SourcesViewProps {
  steps: readonly AiReasoningStep[];
  visibleCount: number;
  phase: AiReasoningPhase;
  title?: ReactNode;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

/** Variant 5 (sources): 新月裁切来源徽标渐进叠放，完成后点击展开来源清单 */
export function AiReasoningSourcesView(p: SourcesViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = !isThinking && p.expanded;

  return (
    <div className="flex flex-col">
      <ReasoningTriggerButton
        isThinking={isThinking}
        isOpen={isOpen}
        regionId={p.regionId}
        onToggle={p.onToggle}
      >
        <SourceTileStack sources={p.steps.slice(0, p.visibleCount)} reduced={p.reduced} />
        <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
          {isThinking ? (
            <ReasoningShimmerSpan
              text={p.title ?? p.labels.sourcesSearching}
              active
              reduced={p.reduced}
              className="font-medium text-muted-foreground"
            />
          ) : (
            <ReasoningDoneLabel title={p.title} verb={p.labels.sourcesFoundVerb(p.steps.length)} />
          )}
        </ReasoningSwapText>
      </ReasoningTriggerButton>

      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <ul
          aria-label={p.labels.sourcesRegionAria}
          data-slot="ai-reasoning-sources"
          className="m-0 mt-1.5 -mx-1.5 flex list-none flex-col p-0"
        >
          {p.steps.map((src) => (
            <SourceListRow key={src.id} step={src} reduced={p.reduced} />
          ))}
        </ul>
      </ReasoningCollapsePanel>
    </div>
  );
}
