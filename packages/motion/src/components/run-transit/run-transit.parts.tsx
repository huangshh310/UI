"use client";

import { motion } from "motion/react";
import type { RunTransitStatus } from "./run-transit.types.js";
import { rtTrack } from "./run-transit.variants.js";

function markSeed(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

export function RouteDualDotIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M4.5 4.25H9.25C10.9 4.25 11.75 5.1 11.75 6.25C11.75 7.4 10.9 8.15 9.25 8.15H6.75C5.1 8.15 4.25 8.9 4.25 10.05C4.25 11.2 5.1 11.75 6.75 11.75H11.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="4" cy="4.25" r="1.75" fill="currentColor" />
      <circle cx="12" cy="11.75" r="1.75" fill="currentColor" />
    </svg>
  );
}

function PixelDotsSvg({ seed, animate }: { seed: number; animate: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
      {Array.from({ length: 9 }, (_, i) => {
        if (((seed >>> i) & 1) === 0 && i !== 4) return null;
        const r = Math.floor(i / 3);
        const c = i % 3;
        return (
          <motion.rect
            key={i}
            x={c * 4.5}
            y={r * 4.5}
            width="3"
            height="3"
            rx="0.6"
            initial={false}
            animate={animate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
            transition={
              animate
                ? { duration: 0.9, repeat: Infinity, delay: (r + c) * 0.11 }
                : { duration: 0.15 }
            }
          />
        );
      })}
    </svg>
  );
}

export function TransitPixelMark({
  agentId,
  busy,
  reduced,
  failed,
}: {
  agentId: string;
  busy: boolean;
  reduced: boolean;
  failed?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: failed ? "var(--ui-destructive)" : "var(--ui-trail)",
        boxShadow: failed
          ? "0 0 10px color-mix(in oklab, var(--ui-destructive) 55%, transparent)"
          : "0 0 12px color-mix(in oklab, var(--ui-trail) 60%, transparent)",
      }}
      className="relative z-[2] inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] text-white"
    >
      <PixelDotsSvg animate={busy && !reduced} seed={markSeed(agentId)} />
    </span>
  );
}

function TransitSheen() {
  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
      <motion.span
        initial={{ x: "-100%" }}
        animate={{ x: "220%" }}
        transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
        className="block h-full w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
      />
    </span>
  );
}

export function TransitProgressBar({
  pct,
  status,
  agentId,
  ariaLabel,
  reduced,
}: {
  pct: number;
  status: RunTransitStatus;
  agentId: string;
  ariaLabel: string;
  reduced: boolean;
}) {
  const fillBg =
    status === "failed"
      ? "linear-gradient(90deg, color-mix(in oklab, var(--ui-destructive) 12%, transparent), color-mix(in oklab, var(--ui-destructive) 36%, transparent))"
      : "linear-gradient(90deg, color-mix(in oklab, var(--ui-trail) 10%, transparent), color-mix(in oklab, var(--ui-trail) 30%, transparent))";
  return (
    <div className={rtTrack}>
      <progress
        value={pct}
        max={100}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        style={{ width: `max(20px, ${pct}%)`, backgroundImage: fillBg }}
        className="relative flex h-full items-center justify-end overflow-visible rounded-full transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
      >
        {status === "running" && !reduced && <TransitSheen />}
        <TransitPixelMark
          agentId={agentId}
          busy={status === "running"}
          failed={status === "failed"}
          reduced={reduced}
        />
      </div>
    </div>
  );
}
