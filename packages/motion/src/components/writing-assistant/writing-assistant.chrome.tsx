"use client";

import { cn } from "@matt-ui/utils";
import { Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useId } from "react";

export function AmbientGlow({ calm }: { calm: boolean }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500",
        calm ? "opacity-20" : "opacity-100",
      )}
    >
      <motion.div
        animate={reduced ? undefined : { x: [0, 12, -6, 0], y: [0, -8, 6, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 10, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -right-8 -bottom-10 h-48 w-48 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-commit-release) 36%, transparent) 0%, color-mix(in oklab, var(--ui-context-file) 22%, transparent) 55%, transparent 75%)",
        }}
      />
      <motion.div
        animate={reduced ? undefined : { x: [0, -10, 8, 0], y: [0, 6, -8, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 12, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -bottom-12 left-6 h-40 w-44 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-trail) 26%, transparent) 0%, transparent 72%)",
        }}
      />
    </div>
  );
}

function SparkleGradientMark() {
  const gid = useId().replaceAll(":", "");
  return (
    <svg aria-hidden="true" width={15} height={15} viewBox="0 0 16 16" className="shrink-0">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--ui-commit-release)" />
          <stop offset="52%" stopColor="var(--ui-context-file)" />
          <stop offset="100%" stopColor="var(--ui-trail-strong)" />
        </linearGradient>
      </defs>
      <path d="M8 1.5L9.7 6.3L14.5 8L9.7 9.7L8 14.5L6.3 9.7L1.5 8L6.3 6.3Z" fill={`url(#${gid})`} />
    </svg>
  );
}

export function AssistantHeader({
  titleId,
  name,
  tagline,
  resetLabel,
  showReset,
  onReset,
}: {
  titleId: string;
  name: ReactNode;
  tagline?: ReactNode;
  resetLabel: string;
  showReset: boolean;
  onReset?: () => void;
}) {
  return (
    <div
      data-slot="writing-assistant-header"
      className="relative z-[1] flex items-center justify-between gap-2 border-b border-border/55 px-4 py-3"
    >
      <div className="min-w-0">
        <p
          id={titleId}
          className="m-0 flex items-center gap-1.5 text-xs font-semibold text-card-foreground"
        >
          <SparkleGradientMark />
          <span>{name}</span>
        </p>
        {tagline && <p className="m-0 text-[11px] text-muted-foreground">{tagline}</p>}
      </div>
      {showReset && onReset && (
        <button
          type="button"
          aria-label={resetLabel}
          onClick={onReset}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted text-card-foreground hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
