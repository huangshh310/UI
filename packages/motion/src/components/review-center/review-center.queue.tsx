import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { Check, Search, ShieldCheck, Undo2, X } from "lucide-react";
import { formatWaitAge, getSlaTone } from "./review-center.model.js";
import type { ReviewFilter, ReviewItem } from "./review-center.types.js";
import {
  rvcFilterActive,
  rvcFilterBtn,
  rvcHeader,
  rvcIconBox,
  rvcKeycap,
  rvcQueueList,
  rvcQueuePane,
  rvcQueueRow,
  rvcQueueRowActive,
} from "./review-center.variants.js";

function slaColor(tone: "ok" | "warn" | "breach") {
  if (tone === "breach") return "text-destructive";
  if (tone === "warn") return "text-warning";
  return "text-muted-foreground";
}

export interface LastBanner {
  decision: "approve" | "reject";
  edited: boolean;
  reason?: string;
}

function lastLabel(last: LastBanner) {
  if (last.decision === "approve") return last.edited ? "已修改并批准" : "已批准";
  return last.reason ? `已拒绝 · ${last.reason}` : "已拒绝";
}

function LastResultBadge({ last, onUndo }: { last: LastBanner; onUndo: () => void }) {
  const ok = last.decision === "approve";
  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-1 font-medium",
          ok ? "text-success" : "text-destructive",
        )}
      >
        {ok ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
        <span>{lastLabel(last)}</span>
      </span>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border-0 bg-card px-2 font-sans text-xs font-medium text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Undo2 size={11} aria-hidden="true" />
        <span>撤销</span>
        <kbd className={rvcKeycap}>Z</kbd>
      </button>
    </div>
  );
}

export function ReviewHeader(props: {
  title: string;
  reviewedCount: number;
  totalCount: number;
  oldestAge: string | null;
  oldestTone: "ok" | "warn" | "breach";
  last: LastBanner | null;
  onUndo: () => void;
}) {
  const ratio = props.totalCount > 0 ? Math.min(1, props.reviewedCount / props.totalCount) : 1;
  return (
    <header className={rvcHeader}>
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-sm leading-5 font-semibold text-card-foreground">
          <ShieldCheck size={15} aria-hidden="true" className="text-trail-strong" />
          <span>{props.title}</span>
        </span>
        <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-muted @min-[26rem]/review:block">
          <span
            className="block h-full rounded-full bg-trail transition-[width] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
            style={{ width: `${ratio * 100}%` }}
          />
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          <strong className="font-semibold text-card-foreground">{props.reviewedCount}</strong> /{" "}
          {props.totalCount} 已审
        </span>
        {props.oldestAge && (
          <span className={cn("text-xs tabular-nums", slaColor(props.oldestTone))}>
            最长等待 {props.oldestAge}
          </span>
        )}
      </div>
      {props.last && <LastResultBadge last={props.last} onUndo={props.onUndo} />}
    </header>
  );
}

function FilterStrip({
  filter,
  counts,
  onChange,
}: {
  filter: ReviewFilter;
  counts: { all: number; high: number; unsure: number };
  onChange: (filter: ReviewFilter) => void;
}) {
  const options: { key: ReviewFilter; label: string; count: number }[] = [
    { key: "all", label: "全部", count: counts.all },
    { key: "high", label: "高风险", count: counts.high },
    { key: "unsure", label: "存疑", count: counts.unsure },
  ];
  return (
    <div className="flex items-center gap-1 px-2 pt-2">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          aria-pressed={filter === opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(rvcFilterBtn, filter === opt.key && rvcFilterActive)}
        >
          <span>{opt.label}</span>
          <span className="tabular-nums">{opt.count}</span>
        </button>
      ))}
    </div>
  );
}

function QueueSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="px-2 pt-2">
      <label className="flex h-7 items-center gap-1.5 rounded-md bg-muted/70 px-2 ring-1 ring-border focus-within:outline-2 focus-within:outline-ring dark:bg-background/50">
        <Search size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="检索待审项…"
          aria-label="检索待审项"
          className="w-full min-w-0 border-0 bg-transparent font-sans text-xs text-card-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
    </div>
  );
}

function QueueRow({
  item,
  active,
  skipped,
  now,
  sla,
  onSelect,
}: {
  item: ReviewItem;
  active: boolean;
  skipped: boolean;
  now: number;
  sla: number;
  onSelect: () => void;
}) {
  const wait = formatWaitAge(item.createdAt, now);
  const tone = getSlaTone(item.createdAt, now, sla);
  return (
    <motion.li layout="position" transition={{ duration: 0.18 }}>
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        onClick={onSelect}
        className={cn(rvcQueueRow, active && rvcQueueRowActive)}
      >
        <span className={rvcIconBox} aria-hidden="true">
          {item.icon ?? <ShieldCheck />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-1.5">
            <span className="truncate font-medium text-card-foreground">{item.title}</span>
            <span className={cn("shrink-0 text-xs tabular-nums", slaColor(tone))}>{wait}</span>
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {item.type}
            {skipped ? " · 已跳过" : ""}
          </span>
        </span>
      </button>
    </motion.li>
  );
}

export function ReviewQueue(props: {
  items: readonly ReviewItem[];
  selectedId: string | null;
  skippedIds: ReadonlySet<string>;
  filter: ReviewFilter;
  counts: { all: number; high: number; unsure: number };
  searchable: boolean;
  search: string;
  now: number;
  sla: number;
  onFilterChange: (filter: ReviewFilter) => void;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <div className={rvcQueuePane}>
      <FilterStrip filter={props.filter} counts={props.counts} onChange={props.onFilterChange} />
      {props.searchable && <QueueSearch value={props.search} onChange={props.onSearchChange} />}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 队列滚动区支持键盘滚动 */}
      <ul aria-label="待审队列" tabIndex={0} className={rvcQueueList}>
        {props.items.map((item) => (
          <QueueRow
            key={item.id}
            item={item}
            active={item.id === props.selectedId}
            skipped={props.skippedIds.has(item.id)}
            now={props.now}
            sla={props.sla}
            onSelect={() => props.onSelect(item.id)}
          />
        ))}
        {props.items.length === 0 && (
          <li className="py-6 text-center text-xs text-muted-foreground">当前筛选下无待审项</li>
        )}
      </ul>
    </div>
  );
}
