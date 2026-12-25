"use client";

import { cn } from "@matt-ui/utils";
import { Check, Globe } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ThinkingSource, ThinkingStateLabels, ThinkingStep } from "./thinking-state.types.js";
import {
  THINKING_SHIMMER_GRADIENT,
  THINKING_SHIMMER_STRONG_GRADIENT,
  tsMoreBtn,
  tsSourceChip,
} from "./thinking-state.variants.js";

const SHIMMER_KEYFRAMES = [
  { backgroundPosition: "100% 0", offset: 0 },
  { backgroundPosition: "100% 0", offset: 0.18 },
  { backgroundPosition: "0% 0", offset: 0.82 },
  { backgroundPosition: "0% 0", offset: 1 },
];

function buildShimmerStyle(tone: "muted" | "strong") {
  return {
    backgroundColor: tone === "strong" ? "var(--ui-card-foreground)" : "var(--ui-muted-foreground)",
    backgroundImage:
      tone === "strong" ? THINKING_SHIMMER_STRONG_GRADIENT : THINKING_SHIMMER_GRADIENT,
    backgroundSize: "300% 100%",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "100% 0",
  };
}

interface ThinkingShimmerTextProps {
  text: string;
  active: boolean;
  reduced: boolean;
  tone?: "muted" | "strong";
  className?: string;
}

export function ThinkingShimmerText({
  text,
  active,
  reduced,
  tone = "muted",
  className,
}: ThinkingShimmerTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const shimmerOn = active && !reduced;

  useEffect(() => {
    const el = spanRef.current;
    if (!shimmerOn || !el || typeof el.animate !== "function") return;
    const anim = el.animate(SHIMMER_KEYFRAMES, {
      duration: 2250,
      iterations: Infinity,
      easing: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    });
    return () => anim.cancel();
  }, [shimmerOn]);

  const solidTone = tone === "strong" ? "text-card-foreground" : "text-muted-foreground";
  return (
    <span
      ref={spanRef}
      data-slot="thinking-state-shimmer"
      data-shimmer={shimmerOn ? "true" : "false"}
      className={cn(
        "inline-block",
        shimmerOn ? "bg-clip-text text-transparent" : solidTone,
        className,
      )}
      style={shimmerOn ? buildShimmerStyle(tone) : undefined}
    >
      {text}
    </span>
  );
}

const PIXELS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export function safeExternalHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function PixelGridMark({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <span aria-hidden="true" className="grid h-3.5 w-3.5 shrink-0 grid-cols-3 gap-[1.5px] p-[1px]">
      {PIXELS.map((idx) => (
        <motion.span
          key={idx}
          animate={
            active && !reduced ? { opacity: [0.25, 1, 0.25] } : { opacity: active ? 0.85 : 0.45 }
          }
          transition={
            active && !reduced
              ? { duration: 1.1, repeat: Infinity, delay: (idx % 4) * 0.14 }
              : { duration: 0 }
          }
          className="rounded-[1px] bg-trail-strong"
        />
      ))}
    </span>
  );
}

function SourceBadge({ source }: { source: ThinkingSource }) {
  const safeHref = safeExternalHref(source.href);
  const titleText = source.domain ? `${source.label} (${source.domain})` : source.label;
  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold text-muted-foreground"
      >
        {source.badge ? source.badge.slice(0, 1) : <Globe size={10} />}
      </span>
      <span className="truncate">{source.label}</span>
    </>
  );

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        title={titleText}
        className={tsSourceChip}
      >
        {content}
      </a>
    );
  }
  return (
    <span title={titleText} className={tsSourceChip}>
      {content}
    </span>
  );
}

type SourceLabels = Pick<ThinkingStateLabels, "moreSources" | "lessSources">;

function StepSources({ step, labels }: { step: ThinkingStep; labels: SourceLabels }) {
  const [expanded, setExpanded] = useState(false);
  const base = step.sources ?? [];
  const extra = step.moreSources ?? [];
  if (base.length === 0 && extra.length === 0) return null;
  const shown = expanded ? [...base, ...extra] : base;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {shown.map((src) => (
        <SourceBadge key={`${src.label}-${src.href ?? ""}`} source={src} />
      ))}
      {extra.length > 0 && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className={tsMoreBtn}>
          {expanded ? labels.lessSources : labels.moreSources(extra.length)}
        </button>
      )}
    </div>
  );
}

function StepAxisDot({
  active,
  hasNext,
  reduced,
}: {
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
}) {
  return (
    <div aria-hidden="true" className="relative flex w-4 shrink-0 flex-col items-center pt-1.5">
      {active ? (
        <motion.span
          animate={reduced ? undefined : { scale: [0.92, 1.15, 0.92], opacity: [0.75, 1, 0.75] }}
          transition={reduced ? { duration: 0 } : { duration: 1.3, repeat: Infinity }}
          className="z-[1] h-2 w-2 rounded-[2px] bg-trail-strong ring-4 ring-trail/20"
        />
      ) : (
        <span className="z-[1] h-1.5 w-1.5 rounded-full bg-muted-foreground/45" />
      )}
      {hasNext && <span className="mt-1.5 w-px flex-1 bg-border/80" />}
    </div>
  );
}

export function TimelineStepRow(props: {
  step: ThinkingStep;
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
  labels: SourceLabels;
}) {
  const { step, active, hasNext, reduced, labels } = props;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
      className="relative flex gap-2.5 pb-3.5 last:pb-0"
    >
      <StepAxisDot active={active} hasNext={hasNext} reduced={reduced} />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[13px] leading-5">
          <ThinkingShimmerText
            text={step.label}
            active={active}
            reduced={reduced}
            tone={active ? "strong" : "muted"}
            className={active ? "font-medium" : undefined}
          />
        </p>
        <StepSources step={step} labels={labels} />
      </div>
    </motion.li>
  );
}

export function TimelineDoneRow({ label, reduced }: { label: string; reduced: boolean }) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2 }}
      className="relative flex items-center gap-2.5 pt-0.5"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-trail-strong/15 text-trail-strong"
      >
        <Check size={11} strokeWidth={2.4} />
      </span>
      <span className="text-[13px] leading-5 font-medium text-card-foreground">{label}</span>
    </motion.li>
  );
}
