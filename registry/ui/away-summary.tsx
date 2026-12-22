// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import {
  type ComponentProps,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const awayFoldClass = (open: boolean) =>
  cn(
    "grid grid-cols-[minmax(0,1fr)] transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
  );

export const awayCardClass = () =>
  "grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";

export const awayActionButtonClass = (kind: AwayItemKind, working: boolean) =>
  cn(
    "relative inline-grid h-[26px] min-w-[60px] max-w-[max(68px,42cqi)] shrink-0 cursor-pointer place-items-center rounded-md px-2.5 text-xs font-medium leading-4 whitespace-nowrap",
    "transition-[color,background-color,box-shadow,transform] duration-(--ui-duration-fast) [@media(hover:none)]:h-9",
    "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
    kind === "needs-you"
      ? "bg-card text-foreground shadow-xs ring-1 ring-border hover:bg-muted/45"
      : "bg-transparent text-muted-foreground hover:bg-muted/75 hover:text-foreground",
    working ? "cursor-default" : "active:scale-[0.97]",
  );

export const awayDotClass = (kind: AwayItemKind) => {
  if (kind === "needs-you") return "bg-warning";
  if (kind === "failed") return "bg-destructive";
  return "bg-info";
};

export const awayFocusRing =
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";

export const awayMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-away-breathe {
    0% { transform: scale(1); opacity: 0.42; }
    70%, 100% { transform: scale(1.95); opacity: 0; }
  }
  @keyframes matt-away-pop {
    0% { transform: scale(0.72); }
    60% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  @keyframes matt-away-tick {
    from { stroke-dashoffset: 1; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes matt-away-fade {
    from { opacity: 0; translate: 0 2px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes matt-away-count {
    from { opacity: 0.35; translate: 0 -2px; }
    to { opacity: 1; translate: 0 0; }
  }
  [data-slot="away-halo"] {
    transform-box: fill-box;
    transform-origin: center;
    animation: matt-away-breathe 2.4s ease-out infinite;
  }
  [data-slot="away-mark"][data-pop="true"] {
    animation: matt-away-pop var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
  [data-slot="away-mark"][data-pop="true"] [data-slot="away-tick"] {
    stroke-dasharray: 1;
    animation: matt-away-tick var(--ui-duration-normal) ease-out 100ms both;
  }
  [data-slot="away-detail"][data-pop="true"] {
    animation: matt-away-fade var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
  [data-slot="away-count-num"] {
    display: inline-block;
    animation: matt-away-count var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
}`;
export type AwayItemKind = "needs-you" | "failed" | "done";

/** 单条离开期间动态：数据模型的列表条目 */
export interface AwaySummaryItem {
  id: string;
  title: string;
  kind: AwayItemKind;
  detail?: string;
  action?: string | false;
}

/** AwaySummaryItem 的兼容别名 */
export type AwayItem = AwaySummaryItem;

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AwaySummaryData {
  /** 用户离开的时间点；也可通过顶层 since 属性提供（非成功态时保持标题时间可见） */
  since?: Date | number | string;
  /** 离开期间的后台动态列表 */
  items: readonly AwaySummaryItem[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AwaySummaryLabels extends DataStateLabels {
  title: string;
  needsYou: (count: number) => string;
  failed: (count: number) => string;
  done: (count: number) => string;
  kindNeedsYou: string;
  kindFailed: string;
  kindDone: string;
  actionNeedsYou: string;
  actionFailed: string;
  actionDone: string;
  showMore: (count: number) => string;
  showLess: string;
  dismiss: string;
  divider: (when: string, total: number) => string;
  sinceClock: (time: string) => string;
}

export interface AwaySummaryBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 离开时间点；优先于 data.since，便于加载或错误态仍在标题栏展示 */
  since?: Date | number | string;
  /** 点击单行操作按钮时触发；未提供时不渲染行内操作按钮 */
  onAction?: (id: string, item: AwaySummaryItem) => void | Promise<unknown>;
  /** 点击「知道了」时触发 */
  onDismiss?: () => void;
  /** 受控折叠状态 */
  collapsed?: boolean;
  /** 非受控初始折叠状态 */
  defaultCollapsed?: boolean;
  /** 折叠状态变更时触发 */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 默认展示行数上限 */
  limit?: number;
  /** 离开时间显示模式 */
  timeStyle?: "duration" | "clock";
  /** 当前时间基准 */
  now?: Date | number;
  /** 覆盖离开时长 / 起始时刻的格式化 */
  formatDate?: (since: Date, now: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AwaySummaryLabels>;
}

export type AwaySummaryProps<TSource = AwaySummaryData> = AwaySummaryBaseProps &
  DataSourceProps<AwaySummaryData, TSource>;
function NeedsYouMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="overflow-visible">
      <circle data-slot="away-halo" cx="7" cy="7" r="5.25" className="fill-warning" />
      <circle cx="7" cy="7" r="5.25" fill="none" strokeWidth="1.5" className="stroke-warning" />
      <circle cx="7" cy="7" r="2.25" className="fill-warning" />
    </svg>
  );
}

function FailedMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" className="fill-destructive" />
      <path
        d="M7 4v3.4"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="stroke-destructive-foreground"
      />
      <circle cx="7" cy="9.8" r="0.85" className="fill-destructive-foreground" />
    </svg>
  );
}

function DoneMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" className="fill-info" />
      <path
        data-slot="away-tick"
        d="M4.3 7.2 6.1 9 9.7 5.2"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="stroke-info-foreground"
      />
    </svg>
  );
}

function AwayMark({ kind, pop }: { kind: AwayItemKind; pop: boolean }) {
  return (
    <span
      data-slot="away-mark"
      data-pop={pop ? "true" : undefined}
      className="relative grid size-3.5 shrink-0 place-items-center"
    >
      {kind === "needs-you" ? <NeedsYouMark /> : kind === "failed" ? <FailedMark /> : <DoneMark />}
    </span>
  );
}
const DEFAULT_AWAY_LABELS: AwaySummaryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "离开期间",
  needsYou: (n) => `${n} 项待决定`,
  failed: (n) => `${n} 项失败`,
  done: (n) => `${n} 项已完成`,
  kindNeedsYou: "待决定",
  kindFailed: "失败",
  kindDone: "已完成",
  actionNeedsYou: "去决定",
  actionFailed: "重试",
  actionDone: "查看",
  showMore: (n) => `展开其余 ${n} 项`,
  showLess: "收起",
  dismiss: "知道了",
  divider: (when, total) => `离开 ${when} · ${total} 条动态`,
  sinceClock: (time) => `自 ${time} 起`,
  empty: "离开期间暂无新动态",
};

function mergeAwayLabels(custom?: Partial<AwaySummaryLabels>): AwaySummaryLabels {
  if (!custom) return DEFAULT_AWAY_LABELS;
  return { ...DEFAULT_AWAY_LABELS, ...custom };
}

function toTimestamp(value: Date | number | string): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDurationText(diffMin: number): string {
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  if (hours < 24) return mins > 0 ? `${hours} 小时 ${mins} 分` : `${hours} 小时`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} 天 ${remHours} 小时` : `${days} 天`;
}

function formatAwayTime(
  since: Date | number | string | undefined,
  nowMs: number,
  timeStyle: "duration" | "clock",
  labels: AwaySummaryLabels,
  formatDate?: (since: Date, now: Date) => string,
): string {
  if (since === undefined) return "";
  const sinceMs = toTimestamp(since);
  if (formatDate) return formatDate(new Date(sinceMs), new Date(nowMs));
  if (timeStyle === "clock") {
    const d = new Date(sinceMs);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return labels.sinceClock(`${hh}:${mm}`);
  }
  const diffMin = Math.max(0, Math.floor((nowMs - sinceMs) / 60_000));
  return formatDurationText(diffMin);
}

function sortAwayItems(items: readonly AwayItem[]): AwayItem[] {
  const needs: AwayItem[] = [];
  const failed: AwayItem[] = [];
  const done: AwayItem[] = [];
  for (const item of items) {
    if (item.kind === "needs-you") needs.push(item);
    else if (item.kind === "failed") failed.push(item);
    else done.push(item);
  }
  return [...needs, ...failed, ...done];
}

function countAwayKinds(items: readonly AwayItem[]) {
  let needsYou = 0;
  let failed = 0;
  let done = 0;
  for (const item of items) {
    if (item.kind === "needs-you") needsYou += 1;
    else if (item.kind === "failed") failed += 1;
    else done += 1;
  }
  return { needsYou, failed, done };
}

function kindLabelText(kind: AwayItemKind, labels: AwaySummaryLabels): string {
  if (kind === "needs-you") return labels.kindNeedsYou;
  if (kind === "failed") return labels.kindFailed;
  return labels.kindDone;
}

function itemActionLabel(item: AwayItem, labels: AwaySummaryLabels): string | null {
  if (item.action === false) return null;
  if (typeof item.action === "string") return item.action;
  if (item.kind === "needs-you") return labels.actionNeedsYou;
  if (item.kind === "failed") return labels.actionFailed;
  return labels.actionDone;
}
interface AwayDividerProps {
  when: string;
  total: number;
  urgentKind: AwayItemKind;
  needsCount: number;
  labels: AwaySummaryLabels;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}

function AwayDivider({
  when,
  total,
  urgentKind,
  needsCount,
  labels,
  buttonRef,
  onOpen,
}: AwayDividerProps) {
  const summaryText = when ? labels.divider(when, total) : `${labels.title} · ${total}`;
  return (
    <div data-slot="away-divider" className="flex min-w-0 items-center gap-2 py-0.5">
      <span className="h-px min-w-2 flex-1 bg-border" aria-hidden="true" />
      <button
        ref={buttonRef}
        type="button"
        aria-expanded="false"
        data-slot="away-divider-button"
        onClick={onOpen}
        className={cn(
          "inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-full ps-2.5 pe-2 text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted/70 hover:text-foreground",
          awayFocusRing,
        )}
      >
        <span className={cn("size-1.5 shrink-0 rounded-full", awayDotClass(urgentKind))} />
        <span className="min-w-0 truncate tabular-nums">{summaryText}</span>
        {needsCount > 0 ? <span className="sr-only">，{labels.needsYou(needsCount)}</span> : null}
        <ChevronDown className="size-3 shrink-0 opacity-60" aria-hidden="true" />
      </button>
      <span className="h-px min-w-2 flex-1 bg-border" aria-hidden="true" />
    </div>
  );
}

interface AwayHeaderProps {
  headingId: string;
  when: string;
  counts: { needsYou: number; failed: number; done: number };
  showCounts: boolean;
  labels: AwaySummaryLabels;
}

function buildCountPills(
  counts: { needsYou: number; failed: number; done: number },
  labels: AwaySummaryLabels,
) {
  const pills: Array<{ kind: AwayItemKind; count: number; text: string }> = [];
  if (counts.needsYou > 0) {
    pills.push({
      kind: "needs-you",
      count: counts.needsYou,
      text: labels.needsYou(counts.needsYou),
    });
  }
  if (counts.failed > 0) {
    pills.push({ kind: "failed", count: counts.failed, text: labels.failed(counts.failed) });
  }
  if (counts.done > 0) {
    pills.push({ kind: "done", count: counts.done, text: labels.done(counts.done) });
  }
  return pills;
}

function AwayHeader({ headingId, when, counts, showCounts, labels }: AwayHeaderProps) {
  const pills = showCounts ? buildCountPills(counts, labels) : [];

  return (
    <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-border/80 px-3.5 pt-2.5 pb-[9px]">
      <div
        id={headingId}
        className="flex min-w-0 items-baseline gap-1.5 truncate text-[13px] leading-5"
      >
        <span className="font-medium text-foreground">{labels.title}</span>
        {when ? (
          <>
            <span aria-hidden="true" className="text-muted-foreground/50">
              ·
            </span>
            <span className="font-normal text-muted-foreground tabular-nums">{when}</span>
          </>
        ) : null}
      </div>

      {pills.length > 0 ? (
        <div className="flex shrink-0 flex-wrap items-center gap-x-1.5 text-xs leading-4 text-muted-foreground whitespace-nowrap tabular-nums">
          {pills.map((pill, idx) => (
            <span key={pill.kind} className="inline-flex items-center gap-1.5">
              {idx > 0 ? (
                <span aria-hidden="true" className="text-muted-foreground/45">
                  ·
                </span>
              ) : null}
              <span className={cn("size-1.5 shrink-0 rounded-full", awayDotClass(pill.kind))} />
              <span key={`${pill.kind}-${pill.count}`} data-slot="away-count-num">
                {pill.text}
              </span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function AwayRowAction({
  item,
  actionLabel,
  working,
  registerAction,
  onFocusAction,
  onRunAction,
}: {
  item: AwayItem;
  actionLabel: string;
  working: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}) {
  return (
    <button
      ref={(node) => registerAction(item.id, node)}
      type="button"
      data-slot="away-action"
      data-kind={item.kind}
      aria-label={`${actionLabel}：${item.title}`}
      aria-busy={working || undefined}
      aria-disabled={working || undefined}
      className={awayActionButtonClass(item.kind, working)}
      onFocus={() => onFocusAction(item.id)}
      onClick={() => onRunAction(item)}
    >
      <span className={cn("max-w-full truncate", working && "opacity-0")}>{actionLabel}</span>
      {working ? (
        <Loader2
          className="absolute size-3 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      ) : null}
    </button>
  );
}

function AwayRowText({ title, detail, pop }: { title: string; detail?: string; pop: boolean }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]">
      <div
        dir="auto"
        title={title}
        className="truncate text-[13px] font-medium leading-5 text-foreground"
      >
        {title}
      </div>
      {detail ? (
        <div
          key={pop ? detail : "detail"}
          data-slot="away-detail"
          data-pop={pop ? "true" : undefined}
          dir="auto"
          title={detail}
          className="truncate text-xs leading-4 text-muted-foreground"
        >
          {detail}
        </div>
      ) : null}
    </div>
  );
}

interface AwayRowProps {
  item: AwayItem;
  labels: AwaySummaryLabels;
  working: boolean;
  pop: boolean;
  canAct: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}

function AwayRow({
  item,
  labels,
  working,
  pop,
  canAct,
  registerAction,
  onFocusAction,
  onRunAction,
}: AwayRowProps) {
  const actionLabel = canAct ? itemActionLabel(item, labels) : null;
  const hasDetail = Boolean(item.detail);

  return (
    <li
      data-slot="away-row"
      data-kind={item.kind}
      className="grid h-12 grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-lg ps-2.5 pe-2 transition-colors duration-(--ui-duration-fast) hover:bg-muted/45"
    >
      <span className={cn("inline-flex", hasDetail ? "mt-[9px] self-start" : "self-center")}>
        <AwayMark kind={item.kind} pop={pop} />
        <span className="sr-only">{kindLabelText(item.kind, labels)}：</span>
      </span>
      <AwayRowText title={item.title} detail={item.detail} pop={pop} />
      {actionLabel !== null ? (
        <AwayRowAction
          item={item}
          actionLabel={actionLabel}
          working={working}
          registerAction={registerAction}
          onFocusAction={onFocusAction}
          onRunAction={onRunAction}
        />
      ) : null}
    </li>
  );
}

interface AwayFooterProps {
  extraCount: number;
  expanded: boolean;
  labels: AwaySummaryLabels;
  moreRef: RefObject<HTMLButtonElement | null>;
  onToggleMore: () => void;
  onDismiss: () => void;
}

function AwayFooter({
  extraCount,
  expanded,
  labels,
  moreRef,
  onToggleMore,
  onDismiss,
}: AwayFooterProps) {
  return (
    <div className="flex items-center gap-1 border-t border-border/80 px-1.5 pt-1 pb-1.5">
      {extraCount > 0 ? (
        <button
          ref={moreRef}
          type="button"
          aria-expanded={expanded}
          data-slot="away-more"
          onClick={onToggleMore}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium leading-4 text-muted-foreground whitespace-nowrap transition-colors duration-(--ui-duration-fast) hover:bg-muted/65 hover:text-foreground [@media(hover:none)]:h-9",
            awayFocusRing,
          )}
        >
          <span>{expanded ? labels.showLess : labels.showMore(extraCount)}</span>
          {expanded ? (
            <ChevronUp className="size-3 shrink-0 opacity-65" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-3 shrink-0 opacity-65" aria-hidden="true" />
          )}
        </button>
      ) : null}

      <button
        type="button"
        aria-expanded="true"
        data-slot="away-dismiss"
        onClick={onDismiss}
        className={cn(
          "ms-auto inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-medium leading-4 text-muted-foreground whitespace-nowrap transition-colors duration-(--ui-duration-fast) hover:bg-muted/65 hover:text-foreground [@media(hover:none)]:h-9",
          awayFocusRing,
        )}
      >
        <Check className="size-3 shrink-0 opacity-75" aria-hidden="true" />
        <span>{labels.dismiss}</span>
      </button>
    </div>
  );
}
function useAwayClock(explicitNow?: Date | number): number {
  const [tick, setTick] = useState(() =>
    explicitNow instanceof Date ? explicitNow.getTime() : (explicitNow ?? Date.now()),
  );

  useEffect(() => {
    if (explicitNow !== undefined) return;
    const timer = window.setInterval(() => setTick(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [explicitNow]);

  if (explicitNow instanceof Date) return explicitNow.getTime();
  if (typeof explicitNow === "number") return explicitNow;
  return tick;
}

/** 保持已有条目在原槽位，避免用户点击解决某项时整列表跳动 */
function useStableAwayOrder(items: readonly AwayItem[]): AwayItem[] {
  const [order, setOrder] = useState<string[]>(() => sortAwayItems(items).map((i) => i.id));
  const incomingIds = items.map((i) => i.id);
  const missing = items.filter((item) => !order.includes(item.id));
  const extraRemoved = order.some((id) => !incomingIds.includes(id));

  if (missing.length > 0 || extraRemoved) {
    const kept = order.filter((id) => incomingIds.includes(id));
    const added = sortAwayItems(missing).map((i) => i.id);
    setOrder([...kept, ...added]);
  }

  return useMemo(() => {
    const byId = new Map(items.map((item) => [item.id, item]));
    const result: AwayItem[] = [];
    for (const id of order) {
      const item = byId.get(id);
      if (item) result.push(item);
    }
    return result;
  }, [items, order]);
}

function useAwayChanges(items: readonly AwayItem[], labels: AwaySummaryLabels) {
  const [prevKinds, setPrevKinds] = useState<Record<string, AwayItemKind>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.kind])),
  );
  const [announcement, setAnnouncement] = useState("");
  const [changedIds, setChangedIds] = useState<ReadonlySet<string>>(() => new Set());

  const changed = items.filter((item) => {
    const prev = prevKinds[item.id];
    return prev !== undefined && prev !== item.kind;
  });

  if (changed.length > 0) {
    const counts = countAwayKinds(items);
    const tail = counts.needsYou > 0 ? `，${labels.needsYou(counts.needsYou)}` : "";
    const parts = changed.map((i) => `${i.title}：${kindLabelText(i.kind, labels)}`);
    setAnnouncement(`${parts.join("；")}${tail}`);
    setChangedIds(new Set(changed.map((i) => i.id)));
    setPrevKinds(Object.fromEntries(items.map((i) => [i.id, i.kind])));
  } else if (items.length !== Object.keys(prevKinds).length) {
    setPrevKinds(Object.fromEntries(items.map((i) => [i.id, i.kind])));
  }

  return { announcement, changedIds };
}

function useAwayPending(onAction?: (id: string, item: AwayItem) => void | Promise<unknown>) {
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runAction = useCallback(
    (item: AwayItem) => {
      if (!onAction || pendingIds.has(item.id)) return;
      const result = onAction(item.id, item);
      if (!result || typeof (result as Promise<unknown>).then !== "function") return;
      setPendingIds((prev) => new Set(prev).add(item.id));
      void Promise.resolve(result).finally(() => {
        if (!mountedRef.current) return;
        setPendingIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
      });
    },
    [onAction, pendingIds],
  );

  return { pendingIds, runAction };
}

function useAwayCollapse(
  controlled: boolean | undefined,
  defaultCollapsed: boolean,
  onCollapsedChange?: (collapsed: boolean) => void,
) {
  const [inner, setInner] = useState(defaultCollapsed);
  const collapsed = controlled ?? inner;

  const setCollapsed = useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onCollapsedChange?.(next);
    },
    [controlled, onCollapsedChange],
  );

  return { collapsed, setCollapsed };
}

function useAwayEscape(
  collapsed: boolean,
  cardRef: RefObject<HTMLElement | null>,
  onEscape: () => void,
) {
  useEffect(() => {
    if (collapsed) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (!cardRef.current?.contains(document.activeElement)) return;
      event.preventDefault();
      onEscape();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [collapsed, cardRef, onEscape]);
}

function useAwayFocusManager(
  collapsed: boolean,
  ordered: readonly AwayItem[],
  dividerRef: RefObject<HTMLButtonElement | null>,
) {
  const actionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lastFocusedId = useRef<string | null>(null);
  const prevCollapsed = useRef(collapsed);

  const registerAction = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) actionRefs.current.set(id, node);
    else actionRefs.current.delete(id);
  }, []);

  const rememberFocus = useCallback((id: string) => {
    lastFocusedId.current = id;
  }, []);

  const focusAction = useCallback((id: string) => {
    actionRefs.current.get(id)?.focus();
  }, []);

  const focusFirstAvailable = useCallback(() => {
    const preferred = lastFocusedId.current;
    if (preferred && actionRefs.current.has(preferred)) {
      actionRefs.current.get(preferred)?.focus();
      return;
    }
    for (const item of ordered) {
      const btn = actionRefs.current.get(item.id);
      if (btn) {
        btn.focus();
        return;
      }
    }
  }, [ordered]);

  useEffect(() => {
    if (prevCollapsed.current === collapsed) return;
    prevCollapsed.current = collapsed;
    if (collapsed) dividerRef.current?.focus();
    else focusFirstAvailable();
  }, [collapsed, dividerRef, focusFirstAvailable]);

  return { registerAction, rememberFocus, focusAction };
}

function useAwayModel(props: AwaySummaryBaseProps, data: AwaySummaryData | undefined) {
  const labels = useMemo(() => mergeAwayLabels(props.labels), [props.labels]);
  const nowMs = useAwayClock(props.now);
  const when = formatAwayTime(
    props.since ?? data?.since,
    nowMs,
    props.timeStyle ?? "duration",
    labels,
    props.formatDate,
  );
  const ordered = useStableAwayOrder(useMemo(() => data?.items ?? [], [data?.items]));
  const counts = useMemo(() => countAwayKinds(ordered), [ordered]);
  const { announcement, changedIds } = useAwayChanges(ordered, labels);
  const safeLimit = Math.max(1, props.limit ?? 5);
  const urgentKind: AwayItemKind =
    counts.needsYou > 0 ? "needs-you" : counts.failed > 0 ? "failed" : "done";

  return {
    labels,
    when,
    ordered,
    counts,
    announcement,
    changedIds,
    visible: ordered.slice(0, safeLimit),
    extra: ordered.slice(safeLimit),
    urgentKind,
  };
}

function useAwayController(
  allProps: AwaySummaryBaseProps,
  data: AwaySummaryData | undefined,
  dividerRef: RefObject<HTMLButtonElement | null>,
  cardRef: RefObject<HTMLElement | null>,
) {
  const [expanded, setExpanded] = useState(false);
  const model = useAwayModel(allProps, data);
  const { pendingIds, runAction } = useAwayPending(allProps.onAction);
  const { collapsed, setCollapsed } = useAwayCollapse(
    allProps.collapsed,
    allProps.defaultCollapsed ?? false,
    allProps.onCollapsedChange,
  );
  const { registerAction, rememberFocus, focusAction } = useAwayFocusManager(
    collapsed,
    model.ordered,
    dividerRef,
  );
  useAwayEscape(
    collapsed,
    cardRef,
    useCallback(() => setCollapsed(true), [setCollapsed]),
  );

  function toggleMore() {
    const next = !expanded;
    setExpanded(next);
    if (next && model.extra[0]) {
      const targetId = model.extra[0].id;
      queueMicrotask(() => focusAction(targetId));
    }
  }

  function dismiss() {
    allProps.onDismiss?.();
    setCollapsed(true);
  }

  return {
    model,
    expanded,
    collapsed,
    setCollapsed,
    pendingIds,
    runAction,
    canAct: Boolean(allProps.onAction),
    registerAction,
    rememberFocus,
    toggleMore,
    dismiss,
  };
}
function nativeDivProps<TSource>({
  data: _d,
  adapter: _a,
  status: _st,
  error: _e,
  onRetry: _r,
  loadingState: _ls,
  emptyState: _es,
  errorState: _ers,
  since: _s,
  onAction: _act,
  onDismiss: _dis,
  collapsed: _c,
  defaultCollapsed: _dc,
  onCollapsedChange: _cc,
  limit: _l,
  timeStyle: _t,
  now: _n,
  formatDate: _fd,
  labels: _lb,
  className: _cn,
  ...rest
}: AwaySummaryProps<TSource>) {
  return rest;
}

interface AwayListProps {
  items: readonly AwayItem[];
  labels: AwaySummaryLabels;
  pendingIds: ReadonlySet<string>;
  changedIds: ReadonlySet<string>;
  canAct: boolean;
  registerAction: (id: string, node: HTMLButtonElement | null) => void;
  onFocusAction: (id: string) => void;
  onRunAction: (item: AwayItem) => void;
}

function AwayRowList({
  items,
  labels,
  pendingIds,
  changedIds,
  canAct,
  ...handlers
}: AwayListProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0">
      {items.map((item) => (
        <AwayRow
          key={item.id}
          item={item}
          labels={labels}
          working={pendingIds.has(item.id)}
          pop={changedIds.has(item.id)}
          canAct={canAct}
          {...handlers}
        />
      ))}
    </ul>
  );
}

function AwayRowsSection({
  visible,
  extra,
  expanded,
  ...rest
}: Omit<AwayListProps, "items"> & {
  visible: readonly AwayItem[];
  extra: readonly AwayItem[];
  expanded: boolean;
}) {
  return (
    <div className="p-1">
      <AwayRowList items={visible} {...rest} />
      {extra.length > 0 ? (
        <div className={awayFoldClass(expanded)} inert={!expanded || undefined}>
          <div className="min-h-0 overflow-hidden">
            <AwayRowList items={extra} {...rest} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface AwayCardFrameProps {
  headingId: string;
  status: DataStatus;
  statusProps: AwaySummaryBaseProps;
  cardRef: RefObject<HTMLElement | null>;
  moreRef: RefObject<HTMLButtonElement | null>;
  ctrl: ReturnType<typeof useAwayController>;
}

function AwayDataRegion({
  status,
  statusProps,
  ctrl,
}: Pick<AwayCardFrameProps, "status" | "statusProps" | "ctrl">) {
  const { model } = ctrl;
  return (
    <DataState
      status={status}
      error={statusProps.error}
      onRetry={statusProps.onRetry}
      loadingState={statusProps.loadingState}
      emptyState={statusProps.emptyState}
      errorState={statusProps.errorState}
      labels={model.labels}
      className="p-3.5"
    >
      <AwayRowsSection
        visible={model.visible}
        extra={model.extra}
        expanded={ctrl.expanded}
        labels={model.labels}
        pendingIds={ctrl.pendingIds}
        changedIds={model.changedIds}
        canAct={ctrl.canAct}
        registerAction={ctrl.registerAction}
        onFocusAction={ctrl.rememberFocus}
        onRunAction={ctrl.runAction}
      />
    </DataState>
  );
}

function AwayCardFrame({
  headingId,
  status,
  statusProps,
  cardRef,
  moreRef,
  ctrl,
}: AwayCardFrameProps) {
  const { model } = ctrl;
  return (
    <div className={awayFoldClass(!ctrl.collapsed)} inert={ctrl.collapsed || undefined}>
      <div className="min-h-0 overflow-hidden p-px">
        <article
          ref={cardRef}
          aria-labelledby={headingId}
          aria-busy={status === "loading" || undefined}
          data-slot="away-card"
          className={awayCardClass()}
        >
          <AwayHeader
            headingId={headingId}
            when={model.when}
            counts={model.counts}
            showCounts={status === "success"}
            labels={model.labels}
          />
          <AwayDataRegion status={status} statusProps={statusProps} ctrl={ctrl} />
          <AwayFooter
            extraCount={status === "success" ? model.extra.length : 0}
            expanded={ctrl.expanded}
            labels={model.labels}
            moreRef={moreRef}
            onToggleMore={ctrl.toggleMore}
            onDismiss={ctrl.dismiss}
          />
        </article>
      </div>
    </div>
  );
}

export function AwaySummary<TSource = AwaySummaryData>(allProps: AwaySummaryProps<TSource>) {
  const headingId = useId();
  const dividerRef = useRef<HTMLButtonElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const adapted = useAdaptedData(allProps);
  const status = resolveDataStatus(allProps.status, !adapted || adapted.items.length === 0);
  const ctrl = useAwayController(allProps, adapted, dividerRef, cardRef);

  return (
    <div
      data-slot="away-summary"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full", allProps.className)}
      {...nativeDivProps(allProps)}
    >
      <style>{awayMotion}</style>
      <div className={awayFoldClass(ctrl.collapsed)} inert={!ctrl.collapsed || undefined}>
        <div className="min-h-0 overflow-hidden">
          <AwayDivider
            when={ctrl.model.when}
            total={ctrl.model.ordered.length}
            urgentKind={ctrl.model.urgentKind}
            needsCount={ctrl.model.counts.needsYou}
            labels={ctrl.model.labels}
            buttonRef={dividerRef}
            onOpen={() => ctrl.setCollapsed(false)}
          />
        </div>
      </div>
      <AwayCardFrame
        headingId={headingId}
        status={status}
        statusProps={allProps}
        cardRef={cardRef}
        moreRef={moreRef}
        ctrl={ctrl}
      />
      <output aria-live="polite" aria-atomic="true" className="sr-only">
        {ctrl.model.announcement}
      </output>
    </div>
  );
}
