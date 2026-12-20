"use client";

import { cn } from "@matt-ui/utils";
import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import type {
  AiImageRevealLabels,
  AiImageRevealPhase,
  AiImageRevealVariant,
} from "./ai-image-reveal.types.js";
import {
  REVEAL_EASE_OUT,
  REVEAL_FOCUS_RING,
  REVEAL_MEDIA_CHIP,
  REVEAL_WAIT_CHIP,
} from "./ai-image-reveal.variants.js";

export const RevealAuroraBackdrop = ({
  visible,
  reduce,
}: {
  visible: boolean;
  reduce: boolean;
}) => (
  <AnimatePresence initial={false}>
    {visible && (
      <motion.div
        key="reveal-surface"
        data-slot="ai-image-reveal-aurora"
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, ease: REVEAL_EASE_OUT } }}
        className="pointer-events-none absolute inset-0 bg-muted"
      >
        {reduce && <div className="absolute inset-0 bg-foreground/[0.04]" />}
      </motion.div>
    )}
  </AnimatePresence>
);

export const RevealScanCurtain = ({
  phase,
  reduce,
  refineSec,
}: {
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}) => {
  if (reduce) return null;
  return (
    <AnimatePresence>
      {phase === "refine" && (
        <motion.div
          key="reveal-curtain"
          aria-hidden="true"
          initial={{ y: "-32%", opacity: 0 }}
          animate={{ y: "112%", opacity: [0, 0.72, 0.56, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: Math.max(0.55, refineSec), ease: REVEAL_EASE_OUT }}
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-transparent via-background/25 to-transparent"
        />
      )}
    </AnimatePresence>
  );
};

export const RevealShimmerHeading = ({ label, reduce }: { label: string; reduce: boolean }) => (
  <span className="relative inline-block font-sans text-[11.5px] font-medium tracking-tight text-foreground">
    {reduce ? (
      <span>{label}</span>
    ) : (
      <motion.span
        className="inline-block bg-clip-text text-transparent"
        style={{
          backgroundColor: "var(--ui-muted-foreground, var(--muted-foreground))",
          backgroundImage:
            "linear-gradient(105deg, var(--ui-muted-foreground, var(--muted-foreground)) 34%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-muted-foreground, var(--muted-foreground)) 66%)",
          backgroundSize: "240% 100%",
          backgroundRepeat: "no-repeat",
        }}
        animate={{ backgroundPosition: ["100% 0%", "0% 0%"] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      >
        {label}
      </motion.span>
    )}
  </span>
);

const RevealPendingStatus = ({
  generatingLabel,
  reduce,
}: {
  generatingLabel: string;
  reduce: boolean;
}) => (
  <motion.div
    key="reveal-pending-status"
    data-slot="ai-image-reveal-status"
    initial={{ opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4, transition: { duration: 0.28, ease: REVEAL_EASE_OUT } }}
    className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start justify-end p-3"
  >
    <div className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1", REVEAL_WAIT_CHIP)}>
      <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
        {!reduce && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-foreground/50 opacity-75" />
        )}
        <span className="relative inline-flex size-1.5 rounded-full bg-foreground/80" />
      </span>
      <RevealShimmerHeading label={generatingLabel} reduce={reduce} />
    </div>
    {!reduce && (
      <div className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-foreground/[0.06]">
        <motion.div
          className="h-full w-1/3 rounded-full bg-foreground/45"
          animate={{ x: ["-100%", "360%"] }}
          transition={{ duration: 1.75, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    )}
  </motion.div>
);

const RevealErrorOverlay = ({
  labels,
  onRetry,
}: {
  labels: AiImageRevealLabels;
  onRetry?: () => void;
}) => (
  <div
    role="alert"
    data-slot="ai-image-reveal-error"
    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/90 px-6 text-center backdrop-blur-md"
  >
    <p className="m-0 text-xs font-medium text-muted-foreground">{labels.loadError}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-foreground px-4 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90",
          REVEAL_FOCUS_RING,
        )}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        <span>{labels.retry}</span>
      </button>
    )}
  </div>
);

const RevealDoneControls = ({
  showReplayButton,
  actions,
  labels,
  onReplay,
}: {
  showReplayButton: boolean;
  actions?: ReactNode;
  labels: AiImageRevealLabels;
  onReplay: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.35, ease: REVEAL_EASE_OUT }}
    className="pointer-events-none absolute inset-0"
  >
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-foreground/20 to-transparent opacity-80 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100"
    />
    {actions && (
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-foreground/25 to-transparent opacity-80 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100"
      />
    )}
    {showReplayButton && (
      <button
        type="button"
        aria-label={labels.replayAriaLabel}
        onClick={onReplay}
        className={cn(
          "pointer-events-auto absolute top-2.5 right-2.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 font-sans text-[11px] font-medium transition-all hover:opacity-90 active:scale-[0.97]",
          REVEAL_MEDIA_CHIP,
          REVEAL_FOCUS_RING,
        )}
      >
        <RotateCcw aria-hidden="true" className="size-3" />
        <span>{labels.replay}</span>
      </button>
    )}
    {actions && (
      <div className="pointer-events-auto absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
        {actions}
      </div>
    )}
  </motion.div>
);

export interface RevealOverlaysProps {
  phase: AiImageRevealPhase;
  reduce: boolean;
  badge?: ReactNode;
  generatingLabel: string;
  showReplayButton: boolean;
  actions?: ReactNode;
  labels: AiImageRevealLabels;
  onReplay: () => void;
  onRetry?: () => void;
}

export const RevealOverlays = (p: RevealOverlaysProps) => {
  const pending = p.phase === "idle" || p.phase === "gather";
  return (
    <>
      {p.badge && (
        <span
          data-slot="ai-image-reveal-badge"
          className={cn(
            "pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex h-6 items-center rounded-full px-2.5 font-mono text-[10.5px] font-medium tracking-tight tabular-nums transition-colors duration-(--ui-duration-normal)",
            pending ? REVEAL_WAIT_CHIP : REVEAL_MEDIA_CHIP,
          )}
        >
          {p.badge}
        </span>
      )}
      <AnimatePresence>
        {pending && <RevealPendingStatus generatingLabel={p.generatingLabel} reduce={p.reduce} />}
      </AnimatePresence>
      {p.phase === "done" && (
        <RevealDoneControls
          showReplayButton={p.showReplayButton}
          actions={p.actions}
          labels={p.labels}
          onReplay={p.onReplay}
        />
      )}
      {p.phase === "error" && <RevealErrorOverlay labels={p.labels} onRetry={p.onRetry} />}
    </>
  );
};

export const RevealCaption = ({
  prompt,
  variant,
  phase,
  alt,
  generatingLabel,
  labels,
}: {
  prompt?: ReactNode;
  variant: AiImageRevealVariant;
  phase: AiImageRevealPhase;
  alt: string;
  generatingLabel: string;
  labels: AiImageRevealLabels;
}) => (
  <>
    {Boolean(prompt) && (
      <figcaption
        data-slot="ai-image-reveal-caption"
        className={cn(
          "flex flex-col gap-0.5",
          variant === "default" ? "mt-2.5 px-0.5" : "mt-2.5 px-1.5 pb-0.5",
        )}
      >
        <span className="text-xs leading-relaxed text-pretty text-muted-foreground">{prompt}</span>
      </figcaption>
    )}
    <output className="sr-only" aria-live="polite">
      {phase === "error"
        ? labels.announceError
        : phase === "done"
          ? labels.announceDone(alt)
          : generatingLabel}
    </output>
  </>
);
