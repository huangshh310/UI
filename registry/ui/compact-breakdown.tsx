// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const cbRoot =
  "group/cb @container/cb w-full max-w-[22.5rem] font-sans text-card-foreground antialiased";

export const cbFrame = [
  "overflow-hidden rounded-xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/cb:rounded-[20px] group-data-[surface=classic]/cb:border-border/85 group-data-[surface=classic]/cb:bg-muted/85 group-data-[surface=classic]/cb:p-1 group-data-[surface=classic]/cb:shadow-none",
].join(" ");

export const cbInner = [
  "bg-card px-4 pt-4 pb-2.5",
  "group-data-[surface=classic]/cb:rounded-2xl group-data-[surface=classic]/cb:border group-data-[surface=classic]/cb:border-border/75 group-data-[surface=classic]/cb:px-3.5 group-data-[surface=classic]/cb:pt-3 group-data-[surface=classic]/cb:pb-2 group-data-[surface=classic]/cb:shadow-2xs",
].join(" ");

export const cbFoot = [
  "flex items-center justify-between gap-2 border-t border-border/65 px-4 py-2.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/cb:border-t-0 group-data-[surface=classic]/cb:px-3 group-data-[surface=classic]/cb:py-2",
].join(" ");

export const cbSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-1 border-0 p-0",
  "group-data-[surface=classic]/cb:gap-0.5 group-data-[surface=classic]/cb:rounded-[10px] group-data-[surface=classic]/cb:bg-muted group-data-[surface=classic]/cb:p-0.5",
].join(" ");

export const cbSwitchBtn = [
  "relative m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/65 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-transparent data-[active=true]:text-card-foreground",
  "group-data-[surface=classic]/cb:h-6 group-data-[surface=classic]/cb:rounded-lg group-data-[surface=classic]/cb:border-0 group-data-[surface=classic]/cb:px-2",
].join(" ");

export const cbDeltaBadge = [
  "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/cb:rounded-full",
].join(" ");
export type CompactBreakdownSurface = "clean" | "classic";

export interface CompactBreakdownItem {
  /** 跨周期保持连续动画的稳定标识，省略时回退为 label */
  id?: string;
  label: string;
  value: number;
  /** 可选自定义颜色（推荐使用 --ui-* 变量） */
  color?: string;
}

export interface CompactBreakdownPeriod {
  id: string;
  label: string;
}

export interface CompactBreakdownProps extends Omit<ComponentProps<"div">, "title"> {
  /** 当前周期分项数据；列表自动按 value 降序排列，堆叠条保留原始顺序 */
  items: readonly CompactBreakdownItem[];
  /** 卡片标题，默认“占比分布” */
  title?: string;
  /** 周期切换选项；省略时不渲染切换器 */
  periods?: readonly CompactBreakdownPeriod[];
  /** 受控当前周期 ID */
  period?: string;
  /** 非受控初始周期 ID */
  defaultPeriod?: string;
  /** 周期切换回调 */
  onPeriodChange?: (periodId: string) => void;
  /** 较上期变化百分比（如 12.4 或 -3.2），在总计右侧展示增减徽标 */
  delta?: number;
  /** 数值格式化函数，统一作用于大数字、分项值与悬停预览 */
  format?: (value: number) => string;
  /** 默认态大数字下方的说明文案，默认“总计” */
  totalLabel?: string;
  /** 底部栏内容；省略时默认显示“最大占比：<首项>”，传 null 隐藏 */
  footer?: ReactNode | null;
  /** 视觉表面：clean（极简单层卡）或 classic（外层灰托盘嵌卡），默认 clean */
  surface?: CompactBreakdownSurface;
}
interface NormalizedBreakdownItem {
  key: string;
  label: string;
  value: number;
  share: number;
  color: string;
}

interface CompactBreakdownModel {
  total: number;
  barItems: readonly NormalizedBreakdownItem[];
  rankedItems: readonly NormalizedBreakdownItem[];
  largest: NormalizedBreakdownItem | null;
}

const CLEAN_CB_PALETTE = [
  "var(--ui-trail-strong)",
  "color-mix(in oklab, var(--ui-trail) 76%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 50%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 28%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 22%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

const CLASSIC_CB_PALETTE = [
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "var(--ui-window-files)",
  "color-mix(in oklab, var(--ui-foreground) 34%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 18%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

function defaultFormatCompactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(value));
}

function buildCompactBreakdownModel(
  items: readonly CompactBreakdownItem[],
  surface: CompactBreakdownSurface,
): CompactBreakdownModel {
  const palette = surface === "classic" ? CLASSIC_CB_PALETTE : CLEAN_CB_PALETTE;
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  const barItems: NormalizedBreakdownItem[] = items.map((item, idx) => {
    const val = Math.max(0, item.value);
    const share = total > 0 ? Math.round((val / total) * 100) : 0;
    return {
      key: item.id ?? item.label,
      label: item.label,
      value: val,
      share,
      color: item.color ?? palette[idx % palette.length] ?? "var(--ui-trail)",
    };
  });

  const rankedItems = barItems
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    .sort((a, b) => b.value - a.value);

  return {
    total,
    barItems,
    rankedItems,
    largest: rankedItems[0] ?? null,
  };
}
function RollingMetricNumber({
  value,
  format,
  reduced,
  className,
}: {
  value: number;
  format: (v: number) => string;
  reduced: boolean;
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (reduced) {
      prevRef.current = value;
      el.textContent = format(value);
      return;
    }
    const from = prevRef.current;
    prevRef.current = value;
    const ctrl = animate(from, value, {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        el.textContent = format(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, format, reduced]);

  return (
    <span aria-hidden="true" className={className} ref={spanRef}>
      {format(value)}
    </span>
  );
}

function DeltaBadge({ delta, reduced }: { delta: number; reduced: boolean }) {
  const up = delta >= 0;
  const formatted = `${Math.abs(delta).toFixed(delta % 1 === 0 ? 0 : 1)}%`;
  return (
    <motion.span
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        cbDeltaBadge,
        up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
      )}
      data-up={up ? "true" : "false"}
      initial={reduced ? false : { opacity: 0, scale: 0.92 }}
      transition={reduced ? { duration: 0 } : { duration: 0.22 }}
    >
      {up ? (
        <ArrowUp aria-hidden="true" className="size-3 shrink-0" />
      ) : (
        <ArrowDown aria-hidden="true" className="size-3 shrink-0" />
      )}
      <span>{formatted}</span>
    </motion.span>
  );
}

function resolveNextPeriod(
  periods: readonly CompactBreakdownPeriod[],
  activeId: string,
  key: string,
): string | null {
  const idx = periods.findIndex((p) => p.id === activeId);
  if (idx === -1) return null;
  const targetIdx: Record<string, number> = {
    ArrowRight: (idx + 1) % periods.length,
    ArrowLeft: (idx - 1 + periods.length) % periods.length,
    Home: 0,
    End: periods.length - 1,
  };
  const next = targetIdx[key];
  return next === undefined ? null : (periods[next]?.id ?? null);
}

interface PeriodSwitchProps {
  periods: readonly CompactBreakdownPeriod[];
  activeId: string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onSelect: (id: string) => void;
}

function PeriodSwitch({ periods, activeId, surface, reduced, onSelect }: PeriodSwitchProps) {
  const pillId = useId();
  const handleKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveNextPeriod(periods, activeId, e.key);
    if (next) {
      e.preventDefault();
      onSelect(next);
    }
  };
  const pillCls = surface === "classic" ? "bg-card shadow-2xs" : "bg-muted/85";
  const pillTrans = reduced
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <fieldset className={cbSwitchWrap}>
      <legend className="sr-only">统计周期</legend>
      {periods.map((period) => {
        const active = period.id === activeId;
        return (
          <button
            aria-pressed={active}
            className={cbSwitchBtn}
            data-active={active}
            key={period.id}
            onClick={() => onSelect(period.id)}
            onKeyDown={handleKey}
            type="button"
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", pillCls)}
                layoutId={reduced ? undefined : pillId}
                transition={pillTrans}
              />
            ) : null}
            <span className="relative z-[1]">{period.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function getSegmentRadius(classic: boolean, isFirst: boolean, isLast: boolean) {
  return cn(
    classic ? "rounded-[2.5px]" : "rounded-[1.5px]",
    isFirst && (classic ? "rounded-l-[4px]" : "rounded-l-[3px]"),
    isLast && (classic ? "rounded-r-[4px]" : "rounded-r-[3px]"),
  );
}

function StackedBarSegment({
  item,
  classic,
  isFirst,
  isLast,
  isActive,
  isDimmed,
  reduced,
  onHover,
}: {
  item: NormalizedBreakdownItem;
  classic: boolean;
  isFirst: boolean;
  isLast: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const dimmedOpacity = classic ? 0.25 : 0.3;
  return (
    <motion.div
      animate={{ opacity: isDimmed ? dimmedOpacity : 1, scaleY: isActive ? 1.5 : 1 }}
      className={cn(
        "h-full min-w-[3px] cursor-pointer",
        getSegmentRadius(classic, isFirst, isLast),
      )}
      layout={!reduced}
      onMouseEnter={() => onHover(item.key)}
      onMouseLeave={() => onHover(null)}
      style={{ backgroundColor: item.color, flexBasis: 0, flexGrow: Math.max(0.01, item.value) }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
    />
  );
}

function BreakdownStackedBar({
  items,
  activeKey,
  surface,
  reduced,
  onHover,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const classic = surface === "classic";
  return (
    <div
      aria-hidden="true"
      className={cn("mt-4 flex w-full items-center gap-0.5", classic ? "h-2" : "h-1.5")}
    >
      {items.map((item, idx) => (
        <StackedBarSegment
          classic={classic}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          isFirst={idx === 0}
          isLast={idx === items.length - 1}
          item={item}
          key={item.key}
          onHover={onHover}
          reduced={reduced}
        />
      ))}
    </div>
  );
}

function RankedListRow({
  item,
  isActive,
  isDimmed,
  format,
  reduced,
  onHover,
}: {
  item: NormalizedBreakdownItem;
  isActive: boolean;
  isDimmed: boolean;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  return (
    <motion.li
      layout={reduced ? false : "position"}
      transition={reduced ? { duration: 0 } : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        className={cn(
          "m-0 -mx-2 flex h-8 w-[calc(100%+1rem)] cursor-pointer appearance-none items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left font-sans text-[13px] transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
          isActive && "bg-muted/65",
          isDimmed && "opacity-45",
        )}
        onBlur={() => onHover(null)}
        onFocus={() => onHover(item.key)}
        onMouseEnter={() => onHover(item.key)}
        onMouseLeave={() => onHover(null)}
        type="button"
      >
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-[2px]"
          style={{ backgroundColor: item.color }}
        />
        <span className="min-w-0 flex-1 truncate text-card-foreground">{item.label}</span>
        <span className="shrink-0 font-medium tabular-nums text-card-foreground">
          {format(item.value)}
        </span>
        <span className="hidden w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground @min-[16rem]/cb:inline">
          {item.share}%
        </span>
      </button>
    </motion.li>
  );
}

function BreakdownRankedList({
  items,
  activeKey,
  format,
  reduced,
  onHover,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  return (
    <ul className="m-0 mt-2.5 flex list-none flex-col p-0">
      {items.map((item) => (
        <RankedListRow
          format={format}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          item={item}
          key={item.key}
          onHover={onHover}
          reduced={reduced}
        />
      ))}
    </ul>
  );
}
function stripCompactProps(raw: CompactBreakdownProps) {
  const {
    items: _i,
    title: _t,
    periods: _ps,
    period: _p,
    defaultPeriod: _dp,
    onPeriodChange: _op,
    delta: _d,
    format: _f,
    totalLabel: _tl,
    footer: _ft,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface MetricHeroProps {
  activeItem: NormalizedBreakdownItem | null;
  total: number;
  delta?: number;
  totalLabel: string;
  format: (v: number) => string;
  reduced: boolean;
}

function MetricHero({ activeItem, total, delta, totalLabel, format, reduced }: MetricHeroProps) {
  const displayValue = activeItem ? activeItem.value : total;
  const deltaText = delta !== undefined ? `，环比 ${delta >= 0 ? "+" : ""}${delta}%` : "";
  const srSummary = activeItem
    ? `${activeItem.label}：${format(activeItem.value)}，占比 ${activeItem.share}%`
    : `${totalLabel}：${format(total)}${deltaText}`;

  return (
    <div className="mt-3.5">
      <span className="sr-only">{srSummary}</span>
      <div className="flex items-center gap-2">
        <RollingMetricNumber
          className="text-2xl leading-8 font-semibold tracking-tight tabular-nums text-card-foreground group-data-[surface=classic]/cb:text-[26px]"
          format={format}
          reduced={reduced}
          value={displayValue}
        />
        {!activeItem && delta !== undefined ? <DeltaBadge delta={delta} reduced={reduced} /> : null}
      </div>
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-4 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {activeItem ? (
          <>
            <span
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: activeItem.color }}
            />
            <span className="truncate">
              {activeItem.label} · {activeItem.share}%
            </span>
          </>
        ) : (
          <span>{totalLabel}</span>
        )}
      </div>
    </div>
  );
}

function resolveFooter(
  rawFooter: ReactNode | null | undefined,
  largest: NormalizedBreakdownItem | null,
) {
  if (rawFooter !== undefined) return rawFooter;
  if (!largest) return null;
  return (
    <span>
      最大占比：<strong className="font-semibold text-card-foreground">{largest.label}</strong>
    </span>
  );
}

function CompactHeader({
  title,
  periods,
  currentPeriod,
  surface,
  reduced,
  onSelectPeriod,
}: {
  title: string;
  periods?: CompactBreakdownProps["periods"];
  currentPeriod: string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onSelectPeriod: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 truncate text-[15px] leading-6 font-semibold tracking-tight text-card-foreground group-data-[surface=classic]/cb:text-[13.5px]">
        {title}
      </p>
      {periods && periods.length > 0 ? (
        <PeriodSwitch
          activeId={currentPeriod}
          onSelect={onSelectPeriod}
          periods={periods}
          reduced={reduced}
          surface={surface}
        />
      ) : null}
    </div>
  );
}

function useCompactBreakdownState(raw: CompactBreakdownProps, surface: CompactBreakdownSurface) {
  const [innerPeriod, setInnerPeriod] = useState(raw.defaultPeriod ?? raw.periods?.[0]?.id ?? "");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const currentPeriod = raw.period ?? innerPeriod;
  const model = useMemo(() => buildCompactBreakdownModel(raw.items, surface), [raw.items, surface]);
  const activeItem = activeKey ? (model.barItems.find((i) => i.key === activeKey) ?? null) : null;
  const changePeriod = (next: string) => {
    if (raw.period === undefined) setInnerPeriod(next);
    raw.onPeriodChange?.(next);
  };
  return { currentPeriod, activeKey, setActiveKey, model, activeItem, changePeriod };
}

function CompactCardBody({
  raw,
  s,
  surface,
  format,
  reduced,
}: {
  raw: CompactBreakdownProps;
  s: ReturnType<typeof useCompactBreakdownState>;
  surface: CompactBreakdownSurface;
  format: (v: number) => string;
  reduced: boolean;
}) {
  return (
    <div className={cbInner}>
      <CompactHeader
        currentPeriod={s.currentPeriod}
        onSelectPeriod={s.changePeriod}
        periods={raw.periods}
        reduced={reduced}
        surface={surface}
        title={raw.title ?? "占比分布"}
      />
      <MetricHero
        activeItem={s.activeItem}
        delta={raw.delta}
        format={format}
        reduced={reduced}
        total={s.model.total}
        totalLabel={raw.totalLabel ?? "总计"}
      />
      <BreakdownStackedBar
        activeKey={s.activeKey}
        items={s.model.barItems}
        onHover={s.setActiveKey}
        reduced={reduced}
        surface={surface}
      />
      <BreakdownRankedList
        activeKey={s.activeKey}
        format={format}
        items={s.model.rankedItems}
        onHover={s.setActiveKey}
        reduced={reduced}
      />
    </div>
  );
}

export function CompactBreakdown(raw: CompactBreakdownProps) {
  const surface = raw.surface ?? "clean";
  const format = raw.format ?? defaultFormatCompactNumber;
  const reduced = Boolean(useReducedMotion());
  const s = useCompactBreakdownState(raw, surface);
  const footerContent = resolveFooter(raw.footer, s.model.largest);
  return (
    <div
      {...stripCompactProps(raw)}
      className={cn(cbRoot, raw.className)}
      data-slot="compact-breakdown"
      data-surface={surface}
    >
      <div className={cbFrame}>
        <CompactCardBody format={format} raw={raw} reduced={reduced} s={s} surface={surface} />
        {footerContent !== null ? <div className={cbFoot}>{footerContent}</div> : null}
      </div>
    </div>
  );
}
