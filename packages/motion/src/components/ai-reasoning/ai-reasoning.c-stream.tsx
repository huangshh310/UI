"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { buildFadeMaskImage, useScrollFadeState } from "./ai-reasoning.a-hooks.js";
import {
  ReasoningChevron,
  ReasoningCollapsePanel,
  ReasoningShimmerSpan,
  ReasoningSummaryLabel,
  ReasoningSwapText,
} from "./ai-reasoning.b-primitives.js";
import type { AiReasoningLabels, AiReasoningPhase, AiReasoningStep } from "./ai-reasoning.types.js";
import { REASONING_EASE, REASONING_FOCUS_RING } from "./ai-reasoning.variants.js";

const ROW_HEIGHT = 40;
const ROW_GAP = 4;

interface CollapsibleHeaderProps {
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

function CollapsibleHeaderLabel(p: CollapsibleHeaderProps) {
  if (p.phase === "thinking") {
    return (
      <ReasoningShimmerSpan
        text={p.title ?? p.labels.streamThinking}
        active
        reduced={p.reduced}
        className="font-medium text-muted-foreground"
      />
    );
  }
  if (p.title !== undefined) {
    return <span className="font-medium text-foreground/80">{p.title}</span>;
  }
  const durLabel = p.duration ?? p.labels.thoughtDuration(p.measuredSeconds);
  return <ReasoningSummaryLabel verb={p.labels.thoughtVerb} suffix={durLabel} />;
}

function CollapsibleHeader(p: CollapsibleHeaderProps) {
  const isThinking = p.phase === "thinking";
  return (
    <button
      type="button"
      aria-expanded={p.expanded}
      aria-controls={p.expanded ? p.regionId : undefined}
      data-slot="ai-reasoning-trigger"
      onClick={isThinking ? undefined : p.onToggle}
      className={cn(
        "m-0 inline-flex min-h-5 self-start items-center gap-1.5 rounded border-0 bg-transparent p-0 text-left text-[13px] leading-[18px] tracking-[-0.005em]",
        REASONING_FOCUS_RING,
        isThinking ? "cursor-default" : "cursor-pointer",
      )}
    >
      <ReasoningSwapText swapKey={p.phase} reduced={p.reduced}>
        <CollapsibleHeaderLabel {...p} />
      </ReasoningSwapText>
      {!isThinking && <ReasoningChevron expanded={p.expanded} />}
    </button>
  );
}

function CollapsibleStepLine({ step, reduced }: { step: AiReasoningStep; reduced: boolean }) {
  const body = step.detail ? `${step.title} ${step.detail}` : step.title;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 0.42, ease: REASONING_EASE }}
      className="m-0 line-clamp-2 min-h-10 text-[13px] leading-5 font-normal tracking-[-0.005em] text-muted-foreground"
    >
      {body}
    </motion.li>
  );
}

function computeStreamGeometry(count: number, maxHeight: number, isThinking: boolean) {
  const contentHeight = count > 0 ? count * ROW_HEIGHT + (count - 1) * ROW_GAP : 0;
  const capped = contentHeight > maxHeight;
  const height = count > 0 ? Math.min(contentHeight, maxHeight) : undefined;
  const shiftY = isThinking && capped ? maxHeight - 16 - contentHeight : 0;
  return { capped, height, shiftY };
}

function buildViewportPresentation(opts: {
  capped: boolean;
  isThinking: boolean;
  maxHeight: number;
  height: number | undefined;
  fadeTop: boolean;
  fadeBottom: boolean;
}) {
  const scrollable = !opts.isThinking && opts.capped;
  const maskImage = buildFadeMaskImage(
    opts.capped && (opts.isThinking || opts.fadeTop),
    opts.capped && (opts.isThinking || opts.fadeBottom),
  );
  const style: CSSProperties = {
    maxHeight: opts.maxHeight,
    height: opts.height,
    ...(maskImage ? { maskImage, WebkitMaskImage: maskImage } : {}),
  };
  const scrollClass = scrollable
    ? cn(
        "overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        REASONING_FOCUS_RING,
      )
    : "overflow-hidden";
  return { scrollable, style, scrollClass };
}

interface CollapsibleViewportProps {
  steps: readonly AiReasoningStep[];
  isThinking: boolean;
  expanded: boolean;
  maxHeight: number;
  reduced: boolean;
  regionAria: string;
}

function CollapsibleViewport(p: CollapsibleViewportProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { capped, height, shiftY } = computeStreamGeometry(
    p.steps.length,
    p.maxHeight,
    p.isThinking,
  );
  const { fades, onScroll } = useScrollFadeState(scrollRef, !p.isThinking && p.expanded, capped);
  const { scrollable, style, scrollClass } = buildViewportPresentation({
    capped,
    isThinking: p.isThinking,
    maxHeight: p.maxHeight,
    height,
    fadeTop: fades.top,
    fadeBottom: fades.bottom,
  });

  return (
    <div
      ref={scrollRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动推演区需支持键盘滚阅
      tabIndex={scrollable && p.expanded ? 0 : undefined}
      aria-label={scrollable ? p.regionAria : undefined}
      onScroll={onScroll}
      data-slot="ai-reasoning-viewport"
      data-capped={capped ? "true" : "false"}
      style={style}
      className={cn(
        "rounded transition-[height] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
        scrollClass,
      )}
    >
      <ol
        data-slot="ai-reasoning-steps"
        style={{ transform: `translateY(${shiftY}px)` }}
        className="m-0 flex list-none flex-col gap-1 p-0 transition-transform duration-500 ease-out motion-reduce:transition-none"
      >
        {p.steps.map((step) => (
          <CollapsibleStepLine key={step.id} step={step} reduced={p.reduced} />
        ))}
      </ol>
    </div>
  );
}

export interface CollapsibleViewProps {
  steps: readonly AiReasoningStep[];
  phase: AiReasoningPhase;
  title?: ReactNode;
  duration?: string;
  measuredSeconds: number;
  maxHeight: number;
  expanded: boolean;
  regionId: string;
  reduced: boolean;
  labels: AiReasoningLabels;
  onToggle: () => void;
}

/** Variant 1 (collapsible / stream): 无框可折叠流式推演 */
export function AiReasoningCollapsibleView(p: CollapsibleViewProps) {
  const isThinking = p.phase === "thinking";
  const isOpen = isThinking || p.expanded;

  return (
    <div className="flex min-h-[206px] flex-col">
      <CollapsibleHeader
        phase={p.phase}
        title={p.title}
        duration={p.duration}
        measuredSeconds={p.measuredSeconds}
        expanded={isOpen}
        regionId={p.regionId}
        reduced={p.reduced}
        labels={p.labels}
        onToggle={p.onToggle}
      />
      <ReasoningCollapsePanel
        open={isOpen && p.steps.length > 0}
        regionId={p.regionId}
        reduced={p.reduced}
      >
        <div className="mt-1.5">
          <CollapsibleViewport
            steps={p.steps}
            isThinking={isThinking}
            expanded={isOpen}
            maxHeight={p.maxHeight}
            reduced={p.reduced}
            regionAria={p.labels.streamRegionAria}
          />
        </div>
      </ReasoningCollapsePanel>
    </div>
  );
}
