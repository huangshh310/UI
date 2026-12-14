/**
 * FanoutGrid 的顶部汇总条与空状态。
 */
import { Inbox, Share2 } from "lucide-react";
import type { ReactNode } from "react";
import { fanoutTimeLabel, type FanoutGridSummary } from "./fan-out-grid.model.js";
import {
  fanoutGridBar,
  fanoutGridEmpty,
  fanoutGridEmptyIcon,
  fanoutGridEmptyText,
  fanoutGridEmptyTitle,
  fanoutGridJob,
  fanoutGridMark,
  fanoutGridSum,
  fanoutGridSumStrong,
  fanoutGridTitle,
} from "./fan-out-grid.variants.js";

interface FanoutGridBarProps {
  title: string;
  job?: string;
  icon?: ReactNode;
  summary: FanoutGridSummary;
  formatCost: (amount: number) => string;
}

export function FanoutGridBar({ title, job, icon, summary, formatCost }: FanoutGridBarProps) {
  const timeLabel = fanoutTimeLabel(summary);
  return (
    <header data-slot="fan-out-grid-bar" className={fanoutGridBar}>
      <span className={fanoutGridMark} aria-hidden="true">
        {icon ?? <Share2 aria-hidden="true" />}
      </span>
      <span data-slot="fan-out-grid-title" className={fanoutGridTitle} title={title}>
        {title}
      </span>
      {job && (
        <span className={fanoutGridJob} dir="auto" title={job}>
          {job}
        </span>
      )}
      <span data-slot="fan-out-grid-sum" className={fanoutGridSum}>
        <span data-slot="fan-out-grid-progress">
          <b className={fanoutGridSumStrong}>{summary.done}</b> / {summary.total}
        </span>
        <span>
          <b className={fanoutGridSumStrong}>{formatCost(summary.cost)}</b>
        </span>
        {timeLabel && <span data-slot="fan-out-grid-time">{timeLabel}</span>}
      </span>
    </header>
  );
}

export function FanoutGridEmpty() {
  return (
    <div data-slot="fan-out-grid-empty" className={fanoutGridEmpty}>
      <div>
        <Inbox aria-hidden="true" className={fanoutGridEmptyIcon} />
        <p className={fanoutGridEmptyTitle}>No tasks yet</p>
        <p className={fanoutGridEmptyText}>Queued tasks will fill in as the fan-out runs.</p>
      </div>
    </div>
  );
}
