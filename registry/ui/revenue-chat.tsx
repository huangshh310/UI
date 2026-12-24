// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { ChatComposer, type ChatComposerModel } from "@/components/ui/chat-composer";
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  Download,
  RotateCw,
  ThumbsUp,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const rcbRootClass = (className?: string): string =>
  cn(
    "@container/rcb relative box-border flex h-full min-h-0 w-full flex-col text-[14px] leading-[22px] text-foreground antialiased",
    className,
  );

export const rcbCardClass = (surface: RevenueChatSurface, className?: string): string =>
  cn(
    "rounded-[14px] bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]",
    className,
  );

export const rcbKpiCardClass = (surface: RevenueChatSurface): string =>
  cn(
    "flex min-w-0 flex-col gap-0.5 rounded-xl bg-card px-3.5 py-3 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const rcbNextChipClass = (surface: RevenueChatSurface): string =>
  cn(
    "inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] bg-card px-3 py-1 text-[13px] leading-5 text-foreground/85 transition-colors",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "border border-border"
      : "border-0 shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const rcbActionBtnClass = (active = false): string =>
  cn(
    "inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] border-0 transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
    active
      ? "bg-info-soft text-info"
      : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
  );

const TONE_SHADES: Record<RevenueSplitTone, readonly [string, string, string]> = {
  blue: ["bg-palette-blue", "bg-palette-blue/55", "bg-palette-blue/28"],
  purple: ["bg-palette-purple", "bg-palette-purple/52", "bg-palette-purple/26"],
  teal: ["bg-palette-teal", "bg-palette-teal/55", "bg-palette-teal/28"],
  amber: ["bg-palette-amber", "bg-palette-amber/55", "bg-palette-amber/28"],
};

export const rcbSplitSegmentClass = (tone: RevenueSplitTone, partIdx: number): string => {
  const shades = TONE_SHADES[tone];
  return shades[Math.min(shades.length - 1, Math.max(0, partIdx))] ?? shades[0];
};
export type RevenueChatSurface = "clean" | "classic";

export type RevenueSplitTone = "blue" | "purple" | "teal" | "amber";

export interface RevenueChatQuote {
  label: string;
  detail?: string;
}

export interface RevenueChatFocus {
  chart: "trend" | "split" | "forecast";
  from: number;
  to: number;
  label: string;
  detail: string;
  turnId?: string;
}

export interface RevenueKpiItem {
  label: string;
  value: string;
  change?: string;
  positive?: boolean;
}

export interface RevenueTrendChart {
  kind: "trend";
  labels: readonly string[];
  current: readonly number[];
  previous: readonly number[];
  currentLabel?: string;
  previousLabel?: string;
  mark?: number;
}

export interface RevenueForecastChart {
  kind: "forecast";
  labels: readonly string[];
  actual: readonly (number | null)[];
  forecast: readonly (number | null)[];
  target?: readonly number[];
  actualLabel?: string;
  forecastLabel?: string;
  targetLabel?: string;
}

export interface RevenueSplitPart {
  name: string;
  value: number;
}

export interface RevenueSplitGroup {
  name: string;
  tone?: RevenueSplitTone;
  parts: readonly RevenueSplitPart[];
}

export interface RevenueSplitChart {
  kind: "split";
  title: string;
  total?: string;
  delta?: string;
  groups: readonly RevenueSplitGroup[];
}

export type RevenueChartSpec = RevenueTrendChart | RevenueForecastChart | RevenueSplitChart;

export interface RevenueUserTurn {
  id?: string;
  role: "user";
  text: string;
  quote?: string | RevenueChatQuote;
}

export interface RevenueAssistantTurn {
  id?: string;
  role: "assistant";
  text: string;
  kpis?: readonly RevenueKpiItem[];
  chart?: RevenueChartSpec;
  caption?: string;
  sources?: readonly string[];
  next?: readonly string[];
}

export type RevenueChatTurn = RevenueUserTurn | RevenueAssistantTurn;

export interface RevenueChatData {
  turns: readonly RevenueChatTurn[];
  starterPrompts?: readonly string[];
}

export interface RevenueChatLabels extends DataStateLabels {
  regionLabel: string;
  threadLabel: string;
  thinkingLabel: string;
  sourcesPrefix: string;
  copyLabel: string;
  copiedLabel: string;
  exportLabel: string;
  exportedLabel: string;
  helpfulLabel: string;
  retryAnswerLabel: string;
  dragHint: string;
  keyboardDragHint: string;
  barHint: string;
  askPlaceholder: (label: string) => string;
  askSubmitLabel: string;
  askCloseLabel: string;
  emptyHeading: string;
  emptySubtitle: string;
  composerPlaceholder: string;
}

export interface RevenueChatBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: RevenueChatSurface;
  turns?: readonly RevenueChatTurn[];
  defaultTurns?: readonly RevenueChatTurn[];
  onAsk?: (
    question: string,
    focus?: RevenueChatFocus,
  ) => RevenueAssistantTurn | Promise<RevenueAssistantTurn>;
  liveIntro?: boolean;
  placeholder?: string;
  starterPrompts?: readonly string[];
  models?: readonly ChatComposerModel[];
  defaultModel?: string;
  label?: string;
  labels?: Partial<RevenueChatLabels>;
}

export type RevenueChatProps<TSource = RevenueChatData> = RevenueChatBaseProps &
  DataSourceProps<RevenueChatData, TSource>;
const FORECAST_Q4_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "按当前增速测算，Q4 预计收口在 $1.41M（置信区间 $1.33M – $1.49M），除非客户流失率翻倍，否则可顺利达成 $1.35M 季度目标。",
  kpis: [{ label: "Q4 预测营收", value: "$1.41M", change: "较上季度 +13.7%", positive: true }],
  caption: "月度营收与 Q4 预测 · 2026 年 7 月 – 12 月",
  chart: {
    kind: "forecast",
    labels: ["7月", "8月", "9月", "10月", "11月", "12月"],
    actual: [368, 402, 430, null, null, null],
    forecast: [null, null, 430, 452, 468, 490],
    target: [450, 450, 450, 450, 450, 450],
    actualLabel: "实际营收",
    forecastLabel: "预测走势",
    targetLabel: "月度目标",
  },
  sources: ["账单系统", "预测引擎"],
  next: ["若流失率翻倍会怎样？", "北美区哪些套餐增长最快？"],
};

const CHURN_STRESS_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "若流失率由 2.1% 翻倍至 4.2%，Q4 预计回落至 $1.29M，较基准预测少 $120K，并将低于 $1.35M 季度目标。",
  kpis: [
    { label: "压力测试 Q4", value: "$1.29M", change: "较基准 -$120K", positive: false },
    { label: "假设流失率", value: "4.2%", change: "+2.1% 压力项", positive: false },
  ],
  caption: "高流失压力情景 · 2026 Q4 月度测算",
  chart: {
    kind: "forecast",
    labels: ["7月", "8月", "9月", "10月", "11月", "12月"],
    actual: [368, 402, 430, null, null, null],
    forecast: [null, null, 430, 432, 428, 430],
    target: [450, 450, 450, 450, 450, 450],
    actualLabel: "实际营收",
    forecastLabel: "压力测算",
    targetLabel: "月度目标",
  },
  sources: ["账单系统", "预测引擎"],
  next: ["预测 Q4 走势", "按大区拆分营收"],
};

const REGION_SPLIT_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "欧洲区仍贡献近一半营收，但北美区环比增速最快（较 Q2 增长 31%）；亚太与拉美体量相对平稳。",
  caption: "按大区与套餐拆分 · 2026 Q3",
  chart: {
    kind: "split",
    title: "2026 Q3",
    total: "$1.24M",
    delta: "较 Q2 +18%",
    groups: [
      {
        name: "欧洲区",
        tone: "blue",
        parts: [
          { name: "企业版", value: 318_000 },
          { name: "专业版", value: 196_000 },
          { name: "基础版", value: 99_000 },
        ],
      },
      {
        name: "北美区",
        tone: "purple",
        parts: [
          { name: "企业版", value: 224_000 },
          { name: "专业版", value: 136_000 },
          { name: "基础版", value: 61_000 },
        ],
      },
      {
        name: "亚太区",
        tone: "teal",
        parts: [
          { name: "企业版", value: 68_000 },
          { name: "专业版", value: 57_000 },
          { name: "基础版", value: 36_000 },
        ],
      },
      {
        name: "拉美区",
        tone: "amber",
        parts: [
          { name: "企业版", value: 18_000 },
          { name: "专业版", value: 16_000 },
          { name: "基础版", value: 10_000 },
        ],
      },
    ],
  },
  sources: ["账单系统"],
  next: ["预测 Q4 走势", "北美区哪些套餐增长最快？"],
};

const W35_JUMP_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "第 35 周（开学季年度续约窗口）单周营收跳涨至 $134K，较去年同期高出 59.5%，主要由 14 笔企业版年付续约集中入账带动，随后四周维持在 $104K 左右的高位平台。",
  kpis: [
    { label: "W35 单周营收", value: "$134K", change: "同比 +59.5%", positive: true },
    { label: "企业版年付入账", value: "14 笔", change: "占比 68%", positive: true },
    { label: "跳涨后周均", value: "$105K", change: "较 8 月均值 +12%", positive: true },
  ],
  sources: ["账单系统", "客户关系库"],
  next: ["按大区拆分营收", "预测 Q4 走势"],
};

function findLatestChart<K extends "trend" | "split">(
  turns: readonly RevenueChatTurn[],
  kind: K,
): (K extends "trend" ? RevenueTrendChart : RevenueSplitChart) | null {
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const t = turns[i];
    if (t?.role === "assistant" && t.chart?.kind === kind) {
      return t.chart as K extends "trend" ? RevenueTrendChart : RevenueSplitChart;
    }
  }
  return null;
}

function buildSplitFocusAnswer(
  focus: RevenueChatFocus,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  const split = findLatestChart(turns, "split");
  const grp = split?.groups[focus.from];
  if (!grp) return REGION_SPLIT_ANSWER;

  const total = grp.parts.reduce((s, p) => s + p.value, 0);
  const top = grp.parts[0];
  const topPct = total > 0 && top ? Math.round((top.value / total) * 100) : 0;

  return {
    role: "assistant",
    text: `${grp.name}在 ${split.title} 共实现 ${formatRcDollars(total)} 营收。${top ? `${top.name}为第一大主力套餐（占比 ${topPct}%）` : ""}，整体客单结构健康。`,
    kpis: grp.parts.map((part) => ({
      label: part.name,
      value: formatRcDollars(part.value),
      change: total > 0 ? `占比 ${Math.round((part.value / total) * 100)}%` : undefined,
      positive: true,
    })),
    caption: `${grp.name} · ${split.title} 套餐拆解`,
    chart: {
      kind: "split",
      title: `${grp.name} · ${split.title}`,
      total: formatRcDollars(total),
      groups: grp.parts.map((part, idx) => ({
        name: part.name,
        tone: idx === 0 ? (grp.tone ?? "blue") : idx === 1 ? "purple" : "teal",
        parts: [{ name: part.name, value: part.value }],
      })),
    },
    sources: ["账单系统"],
    next: ["预测 Q4 走势", "按大区拆分营收"],
  };
}

function buildTrendFocusAnswer(
  focus: RevenueChatFocus,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  const trend = findLatestChart(turns, "trend");
  if (!trend) return W35_JUMP_ANSWER;
  const from = Math.max(0, Math.min(focus.from, focus.to));
  const to = Math.min(trend.labels.length - 1, Math.max(focus.from, focus.to));
  const labels = trend.labels.slice(from, to + 1);
  const curSlice = trend.current.slice(from, to + 1);
  const prevSlice = trend.previous.slice(from, to + 1);
  const sumCur = curSlice.reduce((s, v) => s + v, 0);
  const sumPrev = prevSlice.reduce((s, v) => s + v, 0);
  const yoy = sumPrev > 0 ? (((sumCur - sumPrev) / sumPrev) * 100).toFixed(1) : "0.0";

  return {
    role: "assistant",
    text: `在 ${focus.label} 期间累计实现营收 ${formatRcMoneyK(sumCur)}，较去年同期（${formatRcMoneyK(sumPrev)}）增长 ${yoy}%，单周期均值达到 ${formatRcMoneyK(sumCur / Math.max(1, curSlice.length))}。`,
    kpis: [
      {
        label: `${focus.label} 累计`,
        value: formatRcMoneyK(sumCur),
        change: `同比 +${yoy}%`,
        positive: Number(yoy) >= 0,
      },
      { label: "单周期均值", value: formatRcMoneyK(sumCur / Math.max(1, curSlice.length)) },
      { label: "去年同期", value: formatRcMoneyK(sumPrev) },
    ],
    caption: `${focus.label} 区间营收对比`,
    chart: { kind: "trend", labels, current: curSlice, previous: prevSlice },
    sources: ["账单系统", "客户关系库"],
    next: ["按大区拆分营收", "预测 Q4 走势"],
  };
}

const KEYWORD_RULES: readonly {
  keys: readonly string[];
  answer: (turns: readonly RevenueChatTurn[]) => RevenueAssistantTurn;
}[] = [
  { keys: ["流失", "churn"], answer: () => CHURN_STRESS_ANSWER },
  { keys: ["预测", "q4", "forecast"], answer: () => FORECAST_Q4_ANSWER },
  { keys: ["35", "跳涨", "jump"], answer: () => W35_JUMP_ANSWER },
  { keys: ["大区", "拆分", "region"], answer: () => REGION_SPLIT_ANSWER },
  {
    keys: ["北美", "套餐"],
    answer: (turns) =>
      buildSplitFocusAnswer(
        { chart: "split", from: 1, to: 1, label: "北美区", detail: "$421k" },
        turns,
      ),
  },
];

function deriveBuiltInRevenueAnswer(
  question: string,
  focus: RevenueChatFocus | undefined,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  if (focus?.chart === "split") return buildSplitFocusAnswer(focus, turns);
  if (focus?.chart === "trend") return buildTrendFocusAnswer(focus, turns);
  const q = question.toLowerCase();
  const matched = KEYWORD_RULES.find((rule) => rule.keys.some((key) => q.includes(key)));
  return matched ? matched.answer(turns) : FORECAST_Q4_ANSWER;
}
const RCB_PIXEL_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 0, 1];

const RCB_DEFAULT_TONES: readonly RevenueSplitTone[] = ["blue", "purple", "teal", "amber"];

const DEFAULT_REVENUE_MODELS: readonly ChatComposerModel[] = [
  { id: "auto", name: "自动", description: "按问题复杂度自动匹配分析模型" },
  { id: "deep", name: "深思分析", description: "擅长多维归因、预测与异常拆解" },
  { id: "fast", name: "极速洞察", description: "低延迟返回核心指标与图表摘要" },
];

const DEFAULT_REVENUE_STARTERS: readonly string[] = [
  "上季度整体营收表现如何？",
  "按大区拆分营收",
  "预测 Q4 走势",
];

const DEFAULT_REVENUE_CHAT_LABELS: RevenueChatLabels = {
  loading: "正在载入营收分析对话…",
  empty: "暂无营收对话记录",
  error: "营收对话加载失败",
  retry: "重试",
  regionLabel: "营收图表对话助手",
  threadLabel: "营收分析对话记录",
  thinkingLabel: "正在读取账单系统与客户库…",
  sourcesPrefix: "数据来源",
  copyLabel: "复制回答",
  copiedLabel: "已复制回答",
  exportLabel: "导出数据",
  exportedLabel: "已导出摘要",
  helpfulLabel: "标记有帮助",
  retryAnswerLabel: "重新生成",
  dragHint: "横向拖拽图表可框选区间并针对该时段追问",
  keyboardDragHint: "按 Enter 开始选区，方向键扩展，再次 Enter 追问",
  barHint: "点击任意柱体即可针对该区域追问",
  askPlaceholder: (label) => `就 ${label} 提问…`,
  askSubmitLabel: "提交追问",
  askCloseLabel: "关闭追问浮层",
  emptyHeading: "从任意经营问题开始",
  emptySubtitle: "支持自动生成 KPI 卡片、同比趋势、大区拆解与季度预测，并可在图表上直接框选追问。",
  composerPlaceholder: "询问营收趋势、客户大区或套餐结构…",
};

function formatRcMoneyK(valueK: number): string {
  const safe = Number.isFinite(valueK) ? valueK : 0;
  if (Math.abs(safe) >= 1_000) return `$${(safe / 1_000).toFixed(2)}M`;
  return `$${Math.round(safe)}K`;
}

function formatRcDollars(dollars: number): string {
  const safe = Number.isFinite(dollars) ? dollars : 0;
  if (Math.abs(safe) >= 1_000_000) return `$${(safe / 1_000_000).toFixed(2)}M`;
  if (Math.abs(safe) >= 1_000) return `$${Math.round(safe / 1_000)}k`;
  return `$${Math.round(safe)}`;
}

function normalizeRcQuote(quote?: string | RevenueChatQuote): RevenueChatQuote | null {
  if (!quote) return null;
  if (typeof quote === "string") return { label: quote };
  return quote;
}

function isKpiChangePositive(change: string | undefined, explicit?: boolean): boolean {
  if (explicit !== undefined) return explicit;
  if (!change) return true;
  const trimmed = change.trim();
  if (trimmed.startsWith("+")) return true;
  if (trimmed.startsWith("-")) return false;
  return true;
}

interface LinePointCoord {
  x: number;
  y: number;
  value: number;
}

function buildRcLinePath(
  values: readonly (number | null)[],
  width: number,
  height: number,
  minVal: number,
  maxVal: number,
): { path: string; area: string; coords: (LinePointCoord | null)[] } {
  const padX = 12;
  const padTop = 10;
  const padBottom = 10;
  const plotW = Math.max(1, width - padX * 2);
  const plotH = Math.max(1, height - padTop - padBottom);
  const span = Math.max(1, maxVal - minVal);
  const count = Math.max(1, values.length - 1);

  const coords: (LinePointCoord | null)[] = values.map((v, i) => {
    if (v === null || !Number.isFinite(v)) return null;
    const x = padX + (i / count) * plotW;
    const y = padTop + (1 - (v - minVal) / span) * plotH;
    return { x, y, value: v };
  });

  const valid = coords.filter((c): c is LinePointCoord => c !== null);
  if (valid.length === 0) return { path: "", area: "", coords };

  const cmds: string[] = [];
  let started = false;
  for (const pt of coords) {
    if (!pt) {
      started = false;
      continue;
    }
    cmds.push(`${started ? "L" : "M"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    started = true;
  }
  const path = cmds.join(" ");
  const first = valid[0]!;
  const last = valid[valid.length - 1]!;
  const baseY = (height - padBottom).toFixed(1);
  const area = `${path} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;
  return { path, area, coords };
}
interface RevenueAskPopoverProps {
  focus: RevenueChatFocus;
  leftPct: number;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onSubmit: (question: string, focus: RevenueChatFocus) => void;
  onClose: () => void;
}

function useAskPopoverEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

function PopoverActions({
  canSubmit,
  labels,
  onClose,
}: {
  canSubmit: boolean;
  labels: RevenueChatLabels;
  onClose: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label={labels.askCloseLabel}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="submit"
        aria-label={labels.askSubmitLabel}
        disabled={!canSubmit}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <ArrowUp size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </>
  );
}

function RevenueAskPopover(p: RevenueAskPopoverProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useAskPopoverEscape(p.onClose);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    p.onSubmit(trimmed, p.focus);
    setText("");
  };

  const clampedLeft = Math.min(78, Math.max(22, p.leftPct));

  return (
    <motion.form
      data-rcb-ask-popover=""
      aria-label={`${p.focus.label} ${p.focus.detail}`}
      onSubmit={handleSubmit}
      initial={p.reducedMotion ? false : { opacity: 0, y: -4, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      style={{ left: `${clampedLeft}%` }}
      className="absolute top-2 z-30 flex h-11 w-[288px] -translate-x-1/2 items-center gap-2 rounded-xl bg-popover pr-1.5 pl-4 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_-10px_rgba(0,0,0,0.22)]"
    >
      <span className="sr-only">{p.focus.label}</span>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={p.labels.askPlaceholder(p.focus.label)}
        aria-label={p.labels.askPlaceholder(p.focus.label)}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <PopoverActions canSubmit={Boolean(text.trim())} labels={p.labels} onClose={p.onClose} />
    </motion.form>
  );
}
const PLOT_W = 640;
const PLOT_H = 152;

interface RcLineStageProps {
  chart: RevenueTrendChart | RevenueForecastChart;
  caption?: string;
  gradId: string;
  prepared: PreparedLineSeries;
  sel: LineSel;
  reducedMotion: boolean;
  plotRef: RefObject<HTMLDivElement | null>;
  onFocusChange: (focused: boolean) => void;
}

function RcLinePlotStage({ plotRef, ...p }: RcLineStageProps) {
  const band = computeBandMetrics(p.sel);
  const pointer = buildPointerHandlers(p.sel);
  const hoverIdx = p.sel.picked || p.sel.dragStart !== null ? null : p.sel.hoverIdx;

  return (
    <div
      ref={plotRef}
      role="grid"
      tabIndex={0}
      aria-label={p.caption ?? "周期营收趋势图"}
      data-rcb-line-plot=""
      onFocus={() => p.onFocusChange(true)}
      onBlur={() => p.onFocusChange(false)}
      onKeyDown={(e) => handleLineChartKey(e, p.sel)}
      {...pointer}
      style={{ height: PLOT_H }}
      className="relative w-full cursor-crosshair touch-pan-y rounded-md select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <RcLinePlotSvg
        w={PLOT_W}
        h={PLOT_H}
        gradId={p.gradId}
        chart={p.chart}
        prepared={p.prepared}
        hoverIdx={hoverIdx}
        reducedMotion={p.reducedMotion}
      />
      {band.hasBand ? (
        <div
          aria-hidden="true"
          data-rcb-pick=""
          style={{ left: `${band.leftPct}%`, width: `${band.widthPct}%` }}
          className="pointer-events-none absolute inset-y-1 border-x border-signal/55 bg-signal/10"
        />
      ) : null}
      {hoverIdx !== null ? (
        <RcLineHoverTooltip
          label={p.chart.labels[hoverIdx] ?? ""}
          hoverIdx={hoverIdx}
          leftPct={(hoverIdx / band.maxIdx) * 100}
          chart={p.chart}
          prepared={p.prepared}
        />
      ) : null}
    </div>
  );
}

interface RcLineBodyProps extends RcLineStageProps {
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

function RcLineBody(p: RcLineBodyProps) {
  const band = computeBandMetrics(p.sel);
  const midLabel = p.chart.labels[Math.floor(p.sel.count / 2)] ?? "";

  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-2">
      <div className="flex flex-col justify-between py-2 text-[11px] text-muted-foreground tabular-nums select-none">
        <span>{formatRcMoneyK(p.prepared.maxVal)}</span>
        <span>{formatRcMoneyK((p.prepared.maxVal + p.prepared.minVal) / 2)}</span>
        <span>{formatRcMoneyK(p.prepared.minVal)}</span>
      </div>
      <div className="relative">
        <RcLinePlotStage {...p} />
        {p.sel.picked ? (
          <RevenueAskPopover
            key={`${p.sel.picked.label}-${p.sel.picked.from}-${p.sel.picked.to}`}
            focus={p.sel.picked}
            leftPct={band.leftPct + band.widthPct / 2}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSubmit={(q, f) => {
              p.onAskFocus(q, f);
              p.sel.clearPick();
            }}
            onClose={() => {
              p.sel.clearPick();
              p.plotRef.current?.focus();
            }}
          />
        ) : null}
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums select-none">
          <span>{p.chart.labels[0] ?? ""}</span>
          <span>{midLabel}</span>
          <span>{p.chart.labels[p.sel.count - 1] ?? ""}</span>
        </div>
      </div>
    </div>
  );
}

interface RevenueLineChartProps {
  chart: RevenueTrendChart | RevenueForecastChart;
  caption?: string;
  turnId?: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

function RevenueLineChart(p: RevenueLineChartProps) {
  const gradId = `rcb-grad-${useId()}`;
  const plotRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const sel = useLineChartSelection(p.chart, p.turnId);
  const prepared = useMemo(() => prepareLineSeries(p.chart, PLOT_W, PLOT_H), [p.chart]);

  return (
    <div data-rcb-chart={p.chart.kind} className="flex flex-col gap-1.5">
      <div className={rcbCardClass(p.surface, "px-4 pt-3.5 pb-3")}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px] leading-4">
          <span className="truncate font-medium text-muted-foreground">
            {p.caption ?? "周期营收趋势"}
          </span>
          <RcLineLegend kind={p.chart.kind} prepared={prepared} />
        </div>
        <RcLineBody
          chart={p.chart}
          caption={p.caption}
          gradId={gradId}
          prepared={prepared}
          sel={sel}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          plotRef={plotRef}
          onFocusChange={setFocused}
          onAskFocus={p.onAskFocus}
        />
      </div>
      <p className="m-0 px-0.5 text-xs leading-4 text-muted-foreground">
        {p.labels.dragHint}
        {focused ? ` · ${p.labels.keyboardDragHint}` : ""}
      </p>
    </div>
  );
}
interface PreparedLineSeries {
  minVal: number;
  maxVal: number;
  primary: { path: string; area: string; coords: (LinePointCoord | null)[] };
  secondary: { path: string; coords: (LinePointCoord | null)[] };
  target: { path: string; coords: (LinePointCoord | null)[] } | null;
  primaryLabel: string;
  secondaryLabel: string;
  targetLabel?: string;
}

const collectNumbers = (arr: readonly (number | null)[] | undefined): number[] =>
  (arr ?? []).filter((v): v is number => v !== null && Number.isFinite(v));

function computeAxisBounds(chart: RevenueTrendChart | RevenueForecastChart) {
  const nums =
    chart.kind === "trend"
      ? [...collectNumbers(chart.current), ...collectNumbers(chart.previous)]
      : [
          ...collectNumbers(chart.actual),
          ...collectNumbers(chart.forecast),
          ...collectNumbers(chart.target),
        ];
  const rawMin = nums.length > 0 ? Math.min(...nums) : 0;
  const rawMax = nums.length > 0 ? Math.max(...nums) : 100;
  const pad = Math.max(10, (rawMax - rawMin) * 0.18);
  return {
    minVal: Math.max(0, Math.floor((rawMin - pad) / 10) * 10),
    maxVal: Math.ceil((rawMax + pad) / 10) * 10,
  };
}

function prepareLineSeries(
  chart: RevenueTrendChart | RevenueForecastChart,
  width: number,
  height: number,
): PreparedLineSeries {
  const { minVal, maxVal } = computeAxisBounds(chart);
  if (chart.kind === "trend") {
    return {
      minVal,
      maxVal,
      primary: buildRcLinePath(chart.current, width, height, minVal, maxVal),
      secondary: buildRcLinePath(chart.previous, width, height, minVal, maxVal),
      target: null,
      primaryLabel: chart.currentLabel ?? "本年度",
      secondaryLabel: chart.previousLabel ?? "去年同期",
    };
  }
  return {
    minVal,
    maxVal,
    primary: buildRcLinePath(chart.actual, width, height, minVal, maxVal),
    secondary: buildRcLinePath(chart.forecast, width, height, minVal, maxVal),
    target: chart.target ? buildRcLinePath(chart.target, width, height, minVal, maxVal) : null,
    primaryLabel: chart.actualLabel ?? "实际营收",
    secondaryLabel: chart.forecastLabel ?? "预测走势",
    targetLabel: chart.target ? (chart.targetLabel ?? "目标线") : undefined,
  };
}

function RcLineLegend({
  kind,
  prepared,
}: {
  kind: "trend" | "forecast";
  prepared: PreparedLineSeries;
}) {
  const dashBorder = kind === "forecast" ? "border-palette-blue" : "border-muted-foreground/60";
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-[3px] w-2.5 rounded-full bg-palette-blue" />
        <span>{prepared.primaryLabel}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className={`h-0 w-2.5 border-t-2 border-dashed ${dashBorder}`} />
        <span>{prepared.secondaryLabel}</span>
      </span>
      {prepared.targetLabel ? (
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0 w-2.5 border-t-2 border-dashed border-palette-green"
          />
          <span>{prepared.targetLabel}</span>
        </span>
      ) : null}
    </div>
  );
}

function TooltipRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | null | undefined;
  tone?: "success";
}) {
  if (value === null || value === undefined) return null;
  const valCls = tone === "success" ? "font-medium text-success" : "font-medium text-foreground";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={valCls}>{formatRcMoneyK(value)}</span>
    </div>
  );
}

function RcLineHoverTooltip({
  label,
  hoverIdx,
  leftPct,
  chart,
  prepared,
}: {
  label: string;
  hoverIdx: number;
  leftPct: number;
  chart: RevenueTrendChart | RevenueForecastChart;
  prepared: PreparedLineSeries;
}) {
  const pVal = chart.kind === "trend" ? chart.current[hoverIdx] : chart.actual[hoverIdx];
  const sVal = chart.kind === "trend" ? chart.previous[hoverIdx] : chart.forecast[hoverIdx];
  const tVal = chart.kind === "forecast" ? chart.target?.[hoverIdx] : undefined;

  return (
    <div
      data-rcb-tooltip=""
      style={{ left: `${Math.min(82, Math.max(18, leftPct))}%` }}
      className="pointer-events-none absolute top-1 z-20 min-w-[138px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-border tabular-nums"
    >
      <p className="m-0 mb-1 font-medium text-foreground">{label}</p>
      <TooltipRow label={prepared.primaryLabel} value={pVal} />
      <TooltipRow label={prepared.secondaryLabel} value={sVal} />
      {prepared.targetLabel ? (
        <TooltipRow label={prepared.targetLabel} value={tVal} tone="success" />
      ) : null}
    </div>
  );
}
const indexFromClientX = (el: HTMLElement, clientX: number, count: number): number => {
  const rect = el.getBoundingClientRect();
  const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
  return Math.round(ratio * Math.max(0, count - 1));
};

function buildLineFocus(
  chart: RevenueTrendChart | RevenueForecastChart,
  rawFrom: number,
  rawTo: number,
  turnId?: string,
): RevenueChatFocus {
  const from = Math.min(rawFrom, rawTo);
  const to = Math.max(rawFrom, rawTo);
  const startLabel = chart.labels[from] ?? "";
  const endLabel = chart.labels[to] ?? startLabel;
  const label = from === to ? startLabel : `${startLabel} – ${endLabel}`;
  const values =
    chart.kind === "trend"
      ? chart.current.slice(from, to + 1)
      : chart.labels
          .slice(from, to + 1)
          .map((_, offset) => chart.actual[from + offset] ?? chart.forecast[from + offset] ?? 0);
  const sum = values.reduce((acc, v) => acc + v, 0);
  return { chart: chart.kind, from, to, label, detail: formatRcMoneyK(sum), turnId };
}

function useLineChartSelection(
  chart: RevenueTrendChart | RevenueForecastChart,
  turnId: string | undefined,
) {
  const count = chart.labels.length;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);
  const [picked, setPicked] = useState<RevenueChatFocus | null>(null);
  const [kbPicking, setKbPicking] = useState(false);

  const commitPick = (from: number, to: number) => {
    setPicked(buildLineFocus(chart, from, to, turnId));
    setKbPicking(false);
    setDragStart(null);
    setDragEnd(null);
  };

  const clearPick = () => {
    setPicked(null);
    setKbPicking(false);
    setDragStart(null);
    setDragEnd(null);
  };

  return {
    count,
    hoverIdx,
    setHoverIdx,
    dragStart,
    setDragStart,
    dragEnd,
    setDragEnd,
    picked,
    kbPicking,
    setKbPicking,
    commitPick,
    clearPick,
  };
}

type LineSel = ReturnType<typeof useLineChartSelection>;

function stepKeyCursor(key: string, cur: number, count: number): number | null {
  if (key === "ArrowRight") return Math.min(count - 1, cur + 1);
  if (key === "ArrowLeft") return Math.max(0, cur - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

function handleLineChartKey(event: ReactKeyboardEvent<HTMLDivElement>, sel: LineSel) {
  if (sel.count === 0) return;
  const cur = sel.hoverIdx ?? 0;
  const stepped = stepKeyCursor(event.key, cur, sel.count);
  if (stepped !== null) {
    event.preventDefault();
    sel.setHoverIdx(stepped);
    if (sel.kbPicking) sel.setDragEnd(stepped);
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    if (sel.kbPicking) {
      sel.commitPick(sel.dragStart ?? cur, sel.dragEnd ?? cur);
      return;
    }
    sel.setKbPicking(true);
    sel.setDragStart(cur);
    sel.setDragEnd(cur);
    sel.setHoverIdx(cur);
  } else if (event.key === "Escape") {
    event.preventDefault();
    sel.clearPick();
  }
}

function computeBandMetrics(sel: LineSel) {
  const maxIdx = Math.max(1, sel.count - 1);
  const range = sel.picked
    ? { from: sel.picked.from, to: sel.picked.to }
    : sel.dragStart !== null && sel.dragEnd !== null
      ? { from: Math.min(sel.dragStart, sel.dragEnd), to: Math.max(sel.dragStart, sel.dragEnd) }
      : null;
  if (!range) return { maxIdx, hasBand: false, leftPct: 0, widthPct: 0 };
  return {
    maxIdx,
    hasBand: true,
    leftPct: (range.from / maxIdx) * 100,
    widthPct: Math.max(4, ((range.to - range.from) / maxIdx) * 100),
  };
}

function buildPointerHandlers(sel: LineSel) {
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (sel.count === 0) return;
      const idx = indexFromClientX(e.currentTarget, e.clientX, sel.count);
      sel.clearPick();
      sel.setDragStart(idx);
      sel.setDragEnd(idx);
      sel.setHoverIdx(idx);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (sel.count === 0) return;
      const idx = indexFromClientX(e.currentTarget, e.clientX, sel.count);
      sel.setHoverIdx(idx);
      if (sel.dragStart !== null) sel.setDragEnd(idx);
    },
    onPointerUp: () => {
      if (sel.dragStart === null) return;
      const end = sel.dragEnd ?? sel.dragStart;
      if (Math.abs(end - sel.dragStart) >= 1) sel.commitPick(sel.dragStart, end);
      else {
        sel.setDragStart(null);
        sel.setDragEnd(null);
      }
    },
    onPointerLeave: () => {
      if (sel.dragStart === null) sel.setHoverIdx(null);
    },
  };
}
function RcLineGrid({ w, h, gradId }: { w: number; h: number; gradId: string }) {
  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ui-palette-blue)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--ui-palette-blue)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.18, 0.52, 0.86].map((ratio) => (
        <line
          key={ratio}
          x1={0}
          y1={h * ratio}
          x2={w}
          y2={h * ratio}
          stroke="var(--ui-border)"
          strokeOpacity="0.65"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

function RcLineSecondaryPaths({
  gradId,
  isForecast,
  prepared,
  reducedMotion,
}: {
  gradId: string;
  isForecast: boolean;
  prepared: PreparedLineSeries;
  reducedMotion: boolean;
}) {
  const drawInit = reducedMotion ? false : { pathLength: 0 };
  const drawTr = { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const };
  const secStroke = isForecast ? "var(--ui-palette-blue)" : "var(--ui-muted-foreground)";

  return (
    <>
      {!isForecast && prepared.primary.area ? (
        <path d={prepared.primary.area} fill={`url(#${gradId})`} />
      ) : null}
      {prepared.target?.path ? (
        <path
          d={prepared.target.path}
          fill="none"
          stroke="var(--ui-palette-green)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      ) : null}
      {prepared.secondary.path ? (
        <motion.path
          d={prepared.secondary.path}
          fill="none"
          stroke={secStroke}
          strokeOpacity={isForecast ? 0.9 : 0.45}
          strokeWidth="1.6"
          strokeDasharray="4 4"
          initial={drawInit}
          animate={{ pathLength: 1 }}
          transition={drawTr}
        />
      ) : null}
    </>
  );
}

function RcLineHoverDot({ pt, r, fill }: { pt: LinePointCoord | null; r: string; fill: string }) {
  if (!pt) return null;
  return (
    <circle
      cx={pt.x}
      cy={pt.y}
      r={r}
      fill={fill}
      stroke="var(--ui-card)"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function RcLineHoverOverlay({
  h,
  kind,
  primary,
  secondary,
}: {
  h: number;
  kind: "trend" | "forecast";
  primary: LinePointCoord | null;
  secondary: LinePointCoord | null;
}) {
  const guideX = primary?.x ?? secondary?.x ?? null;
  const secFill = kind === "forecast" ? "var(--ui-palette-blue)" : "var(--ui-muted-foreground)";

  return (
    <>
      {guideX !== null ? (
        <line
          x1={guideX}
          y1={4}
          x2={guideX}
          y2={h - 4}
          stroke="var(--ui-border-strong)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      <RcLineHoverDot pt={primary} r="3.5" fill="var(--ui-palette-blue)" />
      <RcLineHoverDot pt={secondary} r="3" fill={secFill} />
    </>
  );
}

interface RcLinePlotSvgProps {
  w: number;
  h: number;
  gradId: string;
  chart: RevenueTrendChart | RevenueForecastChart;
  prepared: PreparedLineSeries;
  hoverIdx: number | null;
  reducedMotion: boolean;
}

function RcLinePlotSvg(p: RcLinePlotSvgProps) {
  const activePrimary =
    p.hoverIdx !== null ? (p.prepared.primary.coords[p.hoverIdx] ?? null) : null;
  const activeSecondary =
    p.hoverIdx !== null ? (p.prepared.secondary.coords[p.hoverIdx] ?? null) : null;
  const drawInit = p.reducedMotion ? false : { pathLength: 0 };

  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
    >
      <RcLineGrid w={p.w} h={p.h} gradId={p.gradId} />
      <RcLineSecondaryPaths
        gradId={p.gradId}
        isForecast={p.chart.kind === "forecast"}
        prepared={p.prepared}
        reducedMotion={p.reducedMotion}
      />
      {p.prepared.primary.path ? (
        <motion.path
          d={p.prepared.primary.path}
          fill="none"
          stroke="var(--ui-palette-blue)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={drawInit}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}
      <RcLineHoverOverlay
        h={p.h}
        kind={p.chart.kind}
        primary={activePrimary}
        secondary={activeSecondary}
      />
    </svg>
  );
}
const groupTotal = (group: RevenueSplitGroup): number =>
  group.parts.reduce((sum, part) => sum + Math.max(0, part.value), 0);

function SplitBarSegments({
  group,
  total,
  tone,
}: {
  group: RevenueSplitGroup;
  total: number;
  tone: RevenueSplitTone;
}) {
  return (
    <>
      {group.parts.map((part, pIdx) => {
        const segPct = total > 0 ? Math.max(8, (part.value / total) * 100) : 100;
        return (
          <span
            key={part.name}
            style={{ height: `${segPct.toFixed(1)}%` }}
            className={cn(
              "pointer-events-none block w-full rounded-[2px]",
              rcbSplitSegmentClass(tone, pIdx),
            )}
          />
        );
      })}
    </>
  );
}

const BAR_BTN_BASE =
  "flex w-full max-w-[68px] cursor-pointer flex-col-reverse gap-[2px] overflow-hidden rounded-[8px] border-0 bg-transparent p-0 transition-shadow hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface SplitBarColumnProps {
  group: RevenueSplitGroup;
  idx: number;
  maxTotal: number;
  grandTotal: number;
  picked: boolean;
  reducedMotion: boolean;
  onPick: () => void;
}

function SplitBarColumn(p: SplitBarColumnProps) {
  const { group, idx, maxTotal, grandTotal, picked, reducedMotion, onPick } = p;
  const total = groupTotal(group);
  const heightPct = maxTotal > 0 ? Math.max(6, (total / maxTotal) * 100) : 6;
  const tone = group.tone ?? RCB_DEFAULT_TONES[idx % RCB_DEFAULT_TONES.length] ?? "blue";
  const sharePct = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
  const barTitle = group.parts.map((pt) => `${pt.name}: ${formatRcDollars(pt.value)}`).join(" / ");

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <div className="flex h-[176px] w-full flex-col items-center justify-end">
        <span className="mb-1.5 text-xs leading-4 text-muted-foreground tabular-nums">
          {formatRcDollars(total)}
        </span>
        <motion.button
          type="button"
          title={barTitle}
          data-rcb-bar={group.name}
          data-bar-picked={picked ? "true" : undefined}
          aria-pressed={picked}
          aria-label={`${group.name}，${formatRcDollars(total)}，占比 ${sharePct}%`}
          onClick={onPick}
          initial={reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: `${heightPct.toFixed(1)}%`, transformOrigin: "bottom" }}
          className={cn(
            BAR_BTN_BASE,
            picked && "ring-[1.5px] ring-signal ring-offset-2 ring-offset-card",
          )}
        >
          <SplitBarSegments group={group} total={total} tone={tone} />
        </motion.button>
      </div>
      <span className="mt-2 truncate text-xs leading-4 text-muted-foreground">{group.name}</span>
    </div>
  );
}

function buildSplitFocus(
  chart: RevenueSplitChart,
  totals: readonly number[],
  grandTotal: number,
  pickedIdx: number | null,
  turnId?: string,
): RevenueChatFocus | null {
  if (pickedIdx === null) return null;
  const group = chart.groups[pickedIdx];
  if (!group) return null;
  const total = totals[pickedIdx] ?? 0;
  const sharePct = grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0;
  return {
    chart: "split",
    from: pickedIdx,
    to: pickedIdx,
    label: group.name,
    detail: `${formatRcDollars(total)} · 占总营收 ${sharePct}%`,
    turnId,
  };
}

function SplitHeader({ chart }: { chart: RevenueSplitChart }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px] leading-5">
      <span className="text-muted-foreground">{chart.title}</span>
      {chart.total ? (
        <strong className="font-semibold text-foreground tabular-nums">{chart.total}</strong>
      ) : null}
      {chart.delta ? (
        <span className="rounded-md bg-success-soft px-1.5 py-0.5 text-xs leading-4 font-medium text-success tabular-nums">
          {chart.delta}
        </span>
      ) : null}
    </div>
  );
}

interface SplitPlotGridProps {
  chart: RevenueSplitChart;
  axisMax: number;
  grandTotal: number;
  pickedIdx: number | null;
  focus: RevenueChatFocus | null;
  anchorPct: number;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onToggle: (idx: number) => void;
  onSubmitFocus: (q: string, f: RevenueChatFocus) => void;
  onCloseFocus: () => void;
}

function SplitPlotGrid(p: SplitPlotGridProps) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex h-[176px] flex-col justify-between"
      >
        <span className="border-t border-border/65" />
        <span className="border-t border-border/65" />
        <span className="border-t border-border/65" />
      </div>
      <div className="relative z-10 flex items-end gap-4 px-2">
        {p.chart.groups.map((grp, idx) => (
          <SplitBarColumn
            key={grp.name}
            group={grp}
            idx={idx}
            maxTotal={p.axisMax}
            grandTotal={p.grandTotal}
            picked={p.pickedIdx === idx}
            reducedMotion={p.reducedMotion}
            onPick={() => p.onToggle(idx)}
          />
        ))}
      </div>
      {p.focus ? (
        <RevenueAskPopover
          key={`${p.focus.label}-${p.focus.from}`}
          focus={p.focus}
          leftPct={p.anchorPct}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onSubmit={p.onSubmitFocus}
          onClose={p.onCloseFocus}
        />
      ) : null}
    </div>
  );
}

interface RevenueSplitChartProps {
  chart: RevenueSplitChart;
  turnId?: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}

function RevenueSplitChartCard(p: RevenueSplitChartProps) {
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const totals = p.chart.groups.map(groupTotal);
  const grandTotal = totals.reduce((s, v) => s + v, 0);
  const rawMax = totals.length > 0 ? Math.max(...totals) : 100_000;
  const axisMax = Math.max(100_000, Math.ceil(rawMax / 200_000) * 200_000);
  const focus = buildSplitFocus(p.chart, totals, grandTotal, pickedIdx, p.turnId);
  const anchorPct =
    pickedIdx !== null && p.chart.groups.length > 0
      ? ((pickedIdx + 0.5) / p.chart.groups.length) * 100
      : 50;

  return (
    <div data-rcb-chart="split" className="flex flex-col gap-1.5">
      <div className={rcbCardClass(p.surface, "px-5 pt-[18px] pb-3.5")}>
        <SplitHeader chart={p.chart} />
        <div className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-2">
          <div className="flex h-[176px] flex-col justify-between text-[11px] text-muted-foreground tabular-nums select-none">
            <span>{formatRcDollars(axisMax)}</span>
            <span>{formatRcDollars(axisMax / 2)}</span>
            <span>$0</span>
          </div>
          <SplitPlotGrid
            chart={p.chart}
            axisMax={axisMax}
            grandTotal={grandTotal}
            pickedIdx={pickedIdx}
            focus={focus}
            anchorPct={anchorPct}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onToggle={(idx) => setPickedIdx((prev) => (prev === idx ? null : idx))}
            onSubmitFocus={(q, f) => {
              p.onAskFocus(q, f);
              setPickedIdx(null);
            }}
            onCloseFocus={() => setPickedIdx(null)}
          />
        </div>
      </div>
      <p className="m-0 px-0.5 text-xs leading-4 text-muted-foreground">{p.labels.barHint}</p>
    </div>
  );
}
function RevenuePixelMark({ busy, reducedMotion }: { busy: boolean; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-rcb-mark=""
      data-busy={busy ? "true" : undefined}
      className="mt-1 grid size-4 shrink-0 grid-cols-3 place-items-center gap-[1.5px]"
    >
      {RCB_PIXEL_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.12;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.22, 1, 0.22] }}
            transition={{ duration: 1.2, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

function RevenueThinkingRow({ label, reducedMotion }: { label: string; reducedMotion: boolean }) {
  return (
    <div data-rcb-thinking="" aria-live="polite" className="flex items-start gap-3">
      <RevenuePixelMark busy reducedMotion={reducedMotion} />
      <motion.span
        animate={reducedMotion ? undefined : { opacity: [0.45, 0.95, 0.45] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="text-[13.5px] leading-[22px] text-muted-foreground"
      >
        {label}
      </motion.span>
    </div>
  );
}

function RevenueUserBubble({
  turn,
  reducedMotion,
}: {
  turn: RevenueUserTurn;
  reducedMotion: boolean;
}) {
  const quote = normalizeRcQuote(turn.quote);
  return (
    <motion.div
      data-rcb-turn="user"
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-col items-end gap-1"
    >
      {quote ? (
        <div
          data-rcb-quote=""
          className="inline-flex max-w-[85%] items-center gap-1.5 rounded-lg bg-info-soft/75 py-1 pr-2.5 pl-2 text-[12.5px] leading-[18px] text-info shadow-[inset_2px_0_0_var(--ui-signal)]"
        >
          <BarChart3 size={12} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          <span className="truncate font-medium">
            {quote.detail ? `${quote.label} · ${quote.detail}` : quote.label}
          </span>
        </div>
      ) : null}
      <div className="max-w-[80%] rounded-2xl bg-foreground/[0.05] px-3.5 py-[9px] text-[14px] leading-[21px] text-foreground">
        {turn.text}
      </div>
    </motion.div>
  );
}
function AnswerIconBtn({
  label,
  active,
  pressed,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={rcbActionBtnClass(active)}
    >
      {children}
    </button>
  );
}

function RevenueAnswerFooter(p: {
  sources: readonly string[];
  copied: boolean;
  helpful: boolean;
  labels: RevenueChatLabels;
  onCopy: () => void;
  onExport: () => void;
  onHelpful: () => void;
  onRetry: () => void;
}) {
  const copyText = p.copied ? p.labels.copiedLabel : p.labels.copyLabel;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {p.sources.length > 0 ? <span>{p.labels.sourcesPrefix}</span> : null}
        {p.sources.map((src) => (
          <span
            key={src}
            className="inline-flex h-5 items-center rounded-md bg-foreground/[0.05] px-2 text-xs leading-5 text-foreground/75"
          >
            {src}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-0.5">
        <AnswerIconBtn label={copyText} active={p.copied} onClick={p.onCopy}>
          {p.copied ? <Check size={14} strokeWidth={1.9} /> : <Copy size={14} strokeWidth={1.6} />}
        </AnswerIconBtn>
        <AnswerIconBtn label={p.labels.exportLabel} onClick={p.onExport}>
          <Download size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
        <AnswerIconBtn
          label={p.labels.helpfulLabel}
          active={p.helpful}
          pressed={p.helpful}
          onClick={p.onHelpful}
        >
          <ThumbsUp size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
        <AnswerIconBtn label={p.labels.retryAnswerLabel} onClick={p.onRetry}>
          <RotateCw size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
      </div>
    </div>
  );
}

function RevenueKpiGrid({
  kpis,
  surface,
  reducedMotion,
}: {
  kpis: readonly RevenueKpiItem[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      data-rcb-kpis=""
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
      className="grid grid-cols-1 gap-2.5 @[420px]/rcb:grid-cols-2 @[580px]/rcb:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]"
    >
      {kpis.map((kpi) => (
        <div key={kpi.label} className={rcbKpiCardClass(surface)}>
          <span className="truncate text-xs leading-4 text-muted-foreground">{kpi.label}</span>
          <strong
            title={kpi.value}
            className="truncate text-[20px] leading-7 font-medium tracking-tight text-foreground tabular-nums"
          >
            {kpi.value}
          </strong>
          {kpi.change ? (
            <span
              className={cn(
                "truncate text-xs leading-4 tabular-nums",
                isKpiChangePositive(kpi.change, kpi.positive) ? "text-success" : "text-destructive",
              )}
            >
              {kpi.change}
            </span>
          ) : null}
        </div>
      ))}
    </motion.div>
  );
}

function RevenueChartBlock({
  turn,
  turnKey,
  surface,
  reducedMotion,
  labels,
  onAskFocus,
}: {
  turn: RevenueAssistantTurn;
  turnKey: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}) {
  if (!turn.chart) return null;
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
    >
      {turn.chart.kind === "split" ? (
        <RevenueSplitChartCard
          chart={turn.chart}
          turnId={turnKey}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onAskFocus={onAskFocus}
        />
      ) : (
        <RevenueLineChart
          chart={turn.chart}
          caption={turn.caption}
          turnId={turnKey}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onAskFocus={onAskFocus}
        />
      )}
    </motion.div>
  );
}

function RevenueNextChips({
  prompts,
  surface,
  reducedMotion,
  onPickNext,
}: {
  prompts: readonly string[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  onPickNext: (question: string) => void;
}) {
  return (
    <motion.div
      data-rcb-next=""
      initial={reducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.14, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-wrap gap-1.5"
    >
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPickNext(prompt)}
          className={rcbNextChipClass(surface)}
        >
          <span>{prompt}</span>
          <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" className="opacity-55" />
        </button>
      ))}
    </motion.div>
  );
}

interface RevenueAssistantBlockProps {
  turn: RevenueAssistantTurn;
  turnKey: string;
  visibleText: string;
  streaming: boolean;
  showVisuals: boolean;
  isLatest: boolean;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  copied: boolean;
  helpful: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
  onPickNext: (question: string) => void;
  onCopy: () => void;
  onExport: () => void;
  onHelpful: () => void;
  onRetry: () => void;
}

function RevenueAssistantVisuals(p: RevenueAssistantBlockProps) {
  const kpis = p.turn.kpis ?? [];
  const next = p.isLatest ? (p.turn.next ?? []) : [];
  return (
    <>
      {kpis.length > 0 ? (
        <RevenueKpiGrid kpis={kpis} surface={p.surface} reducedMotion={p.reducedMotion} />
      ) : null}
      <RevenueChartBlock
        turn={p.turn}
        turnKey={p.turnKey}
        surface={p.surface}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onAskFocus={p.onAskFocus}
      />
      <RevenueAnswerFooter
        sources={p.turn.sources ?? []}
        copied={p.copied}
        helpful={p.helpful}
        labels={p.labels}
        onCopy={p.onCopy}
        onExport={p.onExport}
        onHelpful={p.onHelpful}
        onRetry={p.onRetry}
      />
      {next.length > 0 ? (
        <RevenueNextChips
          prompts={next}
          surface={p.surface}
          reducedMotion={p.reducedMotion}
          onPickNext={p.onPickNext}
        />
      ) : null}
    </>
  );
}

function RevenueAssistantBlock(p: RevenueAssistantBlockProps) {
  return (
    <div data-rcb-turn="assistant" className="flex flex-col gap-3.5">
      <div className="flex items-start gap-3">
        <RevenuePixelMark busy={p.streaming} reducedMotion={p.reducedMotion} />
        <p className="m-0 min-w-0 flex-1 text-[14px] leading-[22px] text-foreground">
          {p.visibleText}
          {p.streaming && !p.reducedMotion ? (
            <span
              aria-hidden="true"
              data-rcb-caret=""
              className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse align-middle bg-palette-blue"
            />
          ) : null}
        </p>
      </div>
      {p.showVisuals ? <RevenueAssistantVisuals {...p} /> : null}
    </div>
  );
}
const STREAM_STEP_MS = 28;
const STREAM_CHARS_PER_TICK = 4;
const THINK_DELAY_MS = 220;

function useStreamTicker(
  turns: readonly RevenueChatTurn[],
  streamIndex: number | null,
  streamChars: number,
  reducedMotion: boolean,
  onTick: (nextChars: number) => void,
) {
  useEffect(() => {
    if (streamIndex === null || reducedMotion) return;
    const target = turns[streamIndex];
    if (!target || target.role !== "assistant" || streamChars >= target.text.length) return;
    const timer = window.setTimeout(() => {
      onTick(Math.min(target.text.length, streamChars + STREAM_CHARS_PER_TICK));
    }, STREAM_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [streamIndex, streamChars, turns, reducedMotion, onTick]);
}

function useTurnActions() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [helpfulIds, setHelpfulIds] = useState<ReadonlySet<string>>(() => new Set());
  const [notice, setNotice] = useState("");

  const copyTurn = (id: string, text: string) => {
    void navigator.clipboard?.writeText?.(text).catch(() => {});
    setCopiedId(id);
    setNotice("已复制回答");
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1_600);
  };

  const toggleHelpful = (id: string) => {
    setHelpfulIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return { copiedId, helpfulIds, notice, setNotice, copyTurn, toggleHelpful };
}

interface AskContext {
  props: RevenueChatProps<unknown>;
  turns: readonly RevenueChatTurn[];
  thinking: boolean;
  reducedMotion: boolean;
  setInnerTurns: (next: readonly RevenueChatTurn[]) => void;
  setThinking: (next: boolean) => void;
  setStream: (index: number | null, chars: number) => void;
  scrollBottom: () => void;
}

function useAppendAnswer(ctx: AskContext) {
  const { props, reducedMotion, setInnerTurns, setThinking, setStream, scrollBottom } = ctx;
  return useCallback(
    (answer: RevenueAssistantTurn, baseTurns: readonly RevenueChatTurn[]) => {
      const withId: RevenueAssistantTurn = {
        ...answer,
        id: answer.id ?? `rcb-a-${baseTurns.length}`,
      };
      const nextList = [...baseTurns, withId];
      if (props.turns === undefined) setInnerTurns(nextList);
      setThinking(false);
      setStream(reducedMotion ? null : nextList.length - 1, 0);
      window.setTimeout(scrollBottom, 30);
    },
    [props.turns, reducedMotion, scrollBottom, setInnerTurns, setStream, setThinking],
  );
}

function useAskHandler(ctx: AskContext) {
  const {
    props,
    turns,
    thinking,
    reducedMotion,
    setInnerTurns,
    setThinking,
    setStream,
    scrollBottom,
  } = ctx;
  const appendAnswer = useAppendAnswer(ctx);

  return useCallback(
    async (rawQuestion: string, focus?: RevenueChatFocus) => {
      const question = rawQuestion.trim();
      if (!question || thinking) return;
      const userTurn: RevenueUserTurn = {
        id: `rcb-u-${turns.length}`,
        role: "user",
        text: question,
        quote: focus ? { label: focus.label, detail: focus.detail } : undefined,
      };
      const nextTurns = [...turns, userTurn];
      if (props.turns === undefined) setInnerTurns(nextTurns);
      setStream(null, 0);
      setThinking(true);
      window.setTimeout(scrollBottom, 20);
      if (props.onAsk) {
        appendAnswer(await props.onAsk(question, focus), nextTurns);
        return;
      }
      const derived = deriveBuiltInRevenueAnswer(question, focus, nextTurns);
      if (reducedMotion) appendAnswer(derived, nextTurns);
      else window.setTimeout(() => appendAnswer(derived, nextTurns), THINK_DELAY_MS);
    },
    [
      thinking,
      turns,
      props,
      reducedMotion,
      appendAnswer,
      scrollBottom,
      setInnerTurns,
      setStream,
      setThinking,
    ],
  );
}

function useRevenueChatController(
  props: RevenueChatProps<unknown>,
  initialTurns: readonly RevenueChatTurn[],
  reducedMotion: boolean,
  scrollRef: RefObject<HTMLDivElement | null>,
) {
  const [innerTurns, setInnerTurns] = useState<readonly RevenueChatTurn[]>(initialTurns);
  const [thinking, setThinking] = useState(false);
  const [streamIndex, setStreamIndex] = useState<number | null>(() =>
    props.liveIntro && !reducedMotion && initialTurns.length > 0 ? initialTurns.length - 1 : null,
  );
  const [streamChars, setStreamChars] = useState(0);
  const actions = useTurnActions();
  const turns = props.turns ?? innerTurns;

  const setStream = useCallback((idx: number | null, chars: number) => {
    setStreamIndex(idx);
    setStreamChars(chars);
  }, []);

  useStreamTicker(turns, streamIndex, streamChars, reducedMotion, setStreamChars);

  const scrollBottom = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [scrollRef]);

  const ask = useAskHandler({
    props,
    turns,
    thinking,
    reducedMotion,
    setInnerTurns,
    setThinking,
    setStream,
    scrollBottom,
  });

  const replayTurn = (index: number) => {
    if (!reducedMotion) setStream(index, 0);
  };

  const isStreamingTurn = (index: number, turn: RevenueAssistantTurn): boolean =>
    !reducedMotion && streamIndex === index && streamChars < turn.text.length;

  return { turns, thinking, ...actions, ask, replayTurn, isStreamingTurn, streamChars };
}
const EMPTY_RCB_TURNS: readonly RevenueChatTurn[] = [];

const pickRcbSectionAttrs = (
  props: RevenueChatProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    turns: _tu,
    defaultTurns: _dtu,
    onAsk: _oa,
    liveIntro: _li,
    placeholder: _ph,
    starterPrompts: _sp,
    models: _ms,
    defaultModel: _dm,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function RevenueEmptyStarter({
  starters,
  surface,
  reducedMotion,
  labels,
  onPick,
}: {
  starters: readonly string[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onPick: (prompt: string) => void;
}) {
  return (
    <div
      data-rcb-empty=""
      className="mx-auto flex w-full max-w-[540px] flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center"
    >
      <RevenuePixelMark busy={false} reducedMotion={reducedMotion} />
      <h3 className="m-0 text-base leading-6 font-semibold tracking-tight text-foreground">
        {labels.emptyHeading}
      </h3>
      <p className="m-0 text-[13px] leading-5 text-muted-foreground">{labels.emptySubtitle}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {starters.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onPick(prompt)}
            className={rcbNextChipClass(surface)}
          >
            <span>{prompt}</span>
            <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" className="opacity-55" />
          </button>
        ))}
      </div>
    </div>
  );
}

type RcbController = ReturnType<typeof useRevenueChatController>;

function RevenueThreadItem({
  turn,
  idx,
  lastAssistantIdx,
  ctrl,
  surface,
  reducedMotion,
  labels,
}: {
  turn: RevenueChatTurn;
  idx: number;
  lastAssistantIdx: number;
  ctrl: RcbController;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
}) {
  const key = turn.id ?? `rcb-t-${idx}`;
  if (turn.role === "user") {
    return <RevenueUserBubble turn={turn} reducedMotion={reducedMotion} />;
  }
  const streaming = ctrl.isStreamingTurn(idx, turn);
  const visibleText = streaming ? turn.text.slice(0, ctrl.streamChars) : turn.text;
  return (
    <RevenueAssistantBlock
      turn={turn}
      turnKey={key}
      visibleText={visibleText}
      streaming={streaming}
      showVisuals={!streaming}
      isLatest={idx === lastAssistantIdx && !ctrl.thinking}
      surface={surface}
      reducedMotion={reducedMotion}
      copied={ctrl.copiedId === key}
      helpful={ctrl.helpfulIds.has(key)}
      labels={labels}
      onAskFocus={(q, focus) => void ctrl.ask(q, focus)}
      onPickNext={(q) => void ctrl.ask(q)}
      onCopy={() => ctrl.copyTurn(key, turn.text)}
      onExport={() => ctrl.setNotice(labels.exportedLabel)}
      onHelpful={() => ctrl.toggleHelpful(key)}
      onRetry={() => ctrl.replayTurn(idx)}
    />
  );
}

function RevenueThreadList({
  ctrl,
  surface,
  reducedMotion,
  labels,
}: {
  ctrl: RcbController;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
}) {
  const lastAssistantIdx = ctrl.turns.reduce(
    (acc, t, idx) => (t.role === "assistant" ? idx : acc),
    -1,
  );
  return (
    <div className="mx-auto flex w-[min(760px,calc(100%-32px))] flex-col gap-7 py-6">
      {ctrl.turns.map((turn, idx) => (
        <RevenueThreadItem
          key={turn.id ?? `rcb-t-${idx}`}
          turn={turn}
          idx={idx}
          lastAssistantIdx={lastAssistantIdx}
          ctrl={ctrl}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
        />
      ))}
      {ctrl.thinking ? (
        <RevenueThinkingRow label={labels.thinkingLabel} reducedMotion={reducedMotion} />
      ) : null}
    </div>
  );
}

function useRevenueChatSetup<TSource>(
  props: RevenueChatProps<TSource>,
  scrollRef: RefObject<HTMLDivElement | null>,
) {
  const raw = props as RevenueChatProps<unknown>;
  const adapted = useAdaptedData<RevenueChatData, TSource>(props);
  const initialTurns = props.turns ?? props.defaultTurns ?? adapted?.turns ?? EMPTY_RCB_TURNS;
  const starters = props.starterPrompts ?? adapted?.starterPrompts ?? DEFAULT_REVENUE_STARTERS;
  const reducedMotion = Boolean(useReducedMotion());
  const ctrl = useRevenueChatController(raw, initialTurns, reducedMotion, scrollRef);
  const labels = useMemo(
    () => ({ ...DEFAULT_REVENUE_CHAT_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    ctrl,
    starters,
    labels,
    reducedMotion,
    surface: props.surface ?? ("clean" as const),
    models: props.models ?? DEFAULT_REVENUE_MODELS,
  };
}

interface RevenueChatBodyProps {
  sectionId: string;
  scrollRef: RefObject<HTMLDivElement | null>;
  showEmpty: boolean;
  setup: ReturnType<typeof useRevenueChatSetup>;
  defaultModel?: string;
  placeholder?: string;
}

function RevenueChatBody({ scrollRef, ...p }: RevenueChatBodyProps) {
  const { setup } = p;
  return (
    <>
      <div
        ref={scrollRef}
        aria-label={`${setup.labels.threadLabel} ${p.sectionId}`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 独立滚动对话区支持键盘焦点滚动
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {p.showEmpty ? (
          <RevenueEmptyStarter
            starters={setup.starters}
            surface={setup.surface}
            reducedMotion={setup.reducedMotion}
            labels={setup.labels}
            onPick={(prompt) => void setup.ctrl.ask(prompt)}
          />
        ) : (
          <RevenueThreadList
            ctrl={setup.ctrl}
            surface={setup.surface}
            reducedMotion={setup.reducedMotion}
            labels={setup.labels}
          />
        )}
      </div>
      <div className="mx-auto w-[min(760px,calc(100%-32px))] shrink-0 pt-2 pb-4">
        <ChatComposer
          tray={false}
          dictation="对比欧洲区与北美区 Q3 营收增速"
          defaultApproval="ask"
          models={setup.models}
          defaultModel={p.defaultModel ?? setup.models[0]?.id}
          placeholder={p.placeholder ?? setup.labels.composerPlaceholder}
          onSend={(message) => void setup.ctrl.ask(message)}
          className={
            setup.surface === "classic"
              ? "max-w-none rounded-2xl bg-card ring-border"
              : "max-w-none rounded-2xl bg-card shadow-xs ring-border/65"
          }
        />
      </div>
    </>
  );
}

export function RevenueChat<TSource = RevenueChatData>(props: RevenueChatProps<TSource>) {
  const sectionId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const setup = useRevenueChatSetup(props, scrollRef);
  const showEmpty =
    props.status === "empty" || (setup.ctrl.turns.length === 0 && !setup.ctrl.thinking);
  const statusInput = props.status === "empty" ? "success" : props.status;
  const resolvedStatus = resolveDataStatus(statusInput, false);

  return (
    <section
      aria-label={props.label ?? `${setup.labels.regionLabel} ${sectionId}`}
      data-surface={setup.surface}
      className={rcbRootClass(props.className)}
      {...pickRcbSectionAttrs(props as RevenueChatProps<unknown>)}
    >
      <span aria-live="polite" className="sr-only">
        {setup.ctrl.notice}
      </span>
      <DataState
        status={resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={setup.labels}
        skeletonRows={5}
        className="flex min-h-0 flex-1 flex-col"
      >
        <RevenueChatBody
          sectionId={sectionId}
          scrollRef={scrollRef}
          showEmpty={showEmpty}
          setup={setup}
          defaultModel={props.defaultModel}
          placeholder={props.placeholder}
        />
      </DataState>
    </section>
  );
}
