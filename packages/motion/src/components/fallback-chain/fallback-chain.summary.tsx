/**
 * 顶部状态摘要：尝试进度、回答结果与实时总耗时、总费用。
 */
import type { ReactNode } from "react";
import { Clock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  fbkFormatCost,
  fbkFormatDuration,
  fbkSummaryState,
  fbkTotals,
  fbkTryingIndex,
} from "./fallback-chain.data.js";
import type { FallbackAttempt } from "./fallback-chain.types.js";
import { fbkSummaryClass } from "./fallback-chain.variants.js";

interface FbkSummaryProps {
  attempts: readonly FallbackAttempt[];
  now: number;
  starts: ReadonlyMap<string, number>;
}

function fbkSummaryLabel(attempts: readonly FallbackAttempt[], state: string, trying: number) {
  if (state === "empty") return "No models";
  if (state === "trying") {
    return (
      <>
        Attempt <b>{trying + 1}</b> of {attempts.length}
      </>
    );
  }
  if (state === "answered") return "Answered";
  if (state === "failed") return "All failed";
  if (state === "skipped") return "All skipped";
  return "Waiting";
}

export function FallbackChainSummary({ attempts, now, starts }: FbkSummaryProps) {
  const reduced = useReducedMotion();
  const state = fbkSummaryState(attempts);
  const trying = fbkTryingIndex(attempts);
  const { time, cost } = fbkTotals(attempts, now, starts);
  const label: ReactNode = fbkSummaryLabel(attempts, state, trying);
  return (
    <output className={fbkSummaryClass} data-state={state}>
      <motion.span
        key={state}
        className="fbk-state"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      >
        {label}
      </motion.span>
      <span className="fbk-total" aria-label="Time so far">
        <Clock size={12} aria-hidden />
        {fbkFormatDuration(time)}
      </span>
      <span className="fbk-total" aria-label="Cost so far">
        {fbkFormatCost(cost)}
      </span>
    </output>
  );
}
