/**
 * FanoutGrid 的顶部汇总条。
 */
import { Share2 } from "lucide-react";
import type { ReactNode } from "react";
import { fanoutTimeLabel, type FanoutGridSummary } from "./fan-out-grid.model.js";
import type { FanoutGridLabels } from "./fan-out-grid.types.js";
import {
  fanoutGridBar,
  fanoutGridJob,
  fanoutGridMark,
  fanoutGridSum,
  fanoutGridSumStrong,
  fanoutGridTitle,
} from "./fan-out-grid.variants.js";

export interface FanoutGridBarProps {
  title: ReactNode;
  job?: string;
  icon?: ReactNode;
  summary: FanoutGridSummary;
  showSummary: boolean;
  labels: FanoutGridLabels;
  formatCost: (amount: number) => string;
  formatDuration?: (ms: number) => string;
}

export function FanoutGridBar({
  title,
  job,
  icon,
  summary,
  showSummary,
  labels,
  formatCost,
  formatDuration,
}: FanoutGridBarProps) {
  const timeLabel = showSummary ? fanoutTimeLabel(summary, labels, formatDuration) : "";
  const titleAttr = typeof title === "string" ? title : undefined;
  return (
    <header data-slot="fan-out-grid-bar" className={fanoutGridBar}>
      <span className={fanoutGridMark} aria-hidden="true">
        {icon ?? <Share2 aria-hidden="true" />}
      </span>
      <span data-slot="fan-out-grid-title" className={fanoutGridTitle} title={titleAttr}>
        {title}
      </span>
      {job && (
        <span className={fanoutGridJob} dir="auto" title={job}>
          {job}
        </span>
      )}
      {showSummary && (
        <span data-slot="fan-out-grid-sum" className={fanoutGridSum}>
          <span data-slot="fan-out-grid-progress">
            <b className={fanoutGridSumStrong}>{summary.done}</b> / {summary.total}
          </span>
          <span>
            <b className={fanoutGridSumStrong}>{formatCost(summary.cost)}</b>
          </span>
          {timeLabel && <span data-slot="fan-out-grid-time">{timeLabel}</span>}
        </span>
      )}
    </header>
  );
}
