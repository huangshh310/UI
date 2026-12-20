/**
 * 顶部状态摘要：尝试进度、回答结果与实时总耗时、总费用。
 */
import { Clock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import {
  fbkSummaryState,
  fbkTotals,
  fbkTryingIndex,
  type FallbackChainView,
  type FbkSummaryState,
} from "./fallback-chain.data.js";
import type { FallbackAttempt } from "./fallback-chain.types.js";
import { fbkSummaryClass } from "./fallback-chain.variants.js";

interface FbkSummaryProps {
  attempts: readonly FallbackAttempt[];
  now: number;
  starts: ReadonlyMap<string, number>;
  view: FallbackChainView;
}

function fbkSummaryLabel(
  attempts: readonly FallbackAttempt[],
  state: FbkSummaryState,
  trying: number,
  view: FallbackChainView,
): ReactNode {
  const { labels } = view;
  if (state === "empty") return labels.summaryEmpty;
  if (state === "trying") return labels.attemptProgress(trying + 1, attempts.length);
  if (state === "answered") return labels.summaryAnswered;
  if (state === "failed") return labels.summaryFailed;
  if (state === "skipped") return labels.summarySkipped;
  return labels.summaryWaiting;
}

export function FallbackChainSummary({ attempts, now, starts, view }: FbkSummaryProps) {
  const reduced = useReducedMotion();
  const state = fbkSummaryState(attempts);
  const trying = fbkTryingIndex(attempts);
  const { time, cost } = fbkTotals(attempts, now, starts);
  const label = fbkSummaryLabel(attempts, state, trying, view);
  return (
    <output data-slot="fallback-chain-summary" className={fbkSummaryClass} data-state={state}>
      <motion.span
        key={state}
        className="fbk-state"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      >
        {label}
      </motion.span>
      <span className="fbk-total" aria-label={view.labels.timeAria}>
        <Clock size={12} aria-hidden />
        {view.formatDuration(time)}
      </span>
      <span className="fbk-total" aria-label={view.labels.costAria}>
        {view.formatCost(cost)}
      </span>
    </output>
  );
}
