// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionTable：按 DMN 决策表逐条检查请求，并解释命中的规则与输出。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, CircleHelp, Globe, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const decisionTableVariants =
  "@container relative box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [&_*]:box-border [--dt-blue:var(--ui-dmnc-blue,var(--ui-trail-strong))] [--dt-ok:var(--ui-dmnc-ok,var(--ui-success))] [--dt-warn:var(--ui-dmnc-warn,var(--ui-warning))] [--dt-bad:var(--ui-dmnc-bad,var(--ui-destructive))] [--dt-info:var(--ui-dmnc-info,var(--ui-info))]";

export const dmnHead = "flex min-h-9 flex-wrap items-center gap-2 px-4 pt-3";
export const dmnMark = "grid size-4 shrink-0 grid-cols-3 content-center justify-center gap-[1.5px]";
export const dmnPixelOn = "size-[3px] bg-(--dt-blue)";
export const dmnPixelOff = "size-[3px] opacity-0";
export const dmnName =
  "min-w-0 max-w-full truncate text-[13px] leading-5 font-medium text-card-foreground";
export const dmnVersion =
  "rounded-md bg-muted px-1.5 text-[11.5px] leading-5 text-muted-foreground";
export const dmnMeta = "ml-auto text-xs leading-5 whitespace-nowrap text-muted-foreground";
export const dmnPolicy =
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-lg bg-card pr-2 pl-0.5 text-xs whitespace-nowrap text-muted-foreground shadow-xs ring-1 ring-border";
export const dmnPolicyCode =
  "grid size-[18px] place-items-center rounded-md bg-card-foreground font-sans text-[11px] leading-none font-semibold text-card";
export const dmnRequest =
  "mx-3.5 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-foreground/[.025] px-3 py-2.5 ring-1 ring-border ring-inset dark:bg-foreground/[.04]";
export const dmnWho = "flex min-w-0 shrink-0 items-center gap-2.5";
export const dmnAvatar =
  "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-medium text-muted-foreground ring-1 ring-border";
export const dmnAvatarSmall = "size-[22px] text-[10px]";
export const dmnAvatarImage = "absolute inset-0 size-full object-cover";
export const dmnWhoText = "flex min-w-0 flex-col";
export const dmnRequestName = "truncate text-[13px] leading-4 font-medium text-card-foreground";
export const dmnSource = "flex min-w-0 items-center gap-1 text-xs leading-4 text-muted-foreground";
export const dmnSourceLogo =
  "inline-flex size-3.5 shrink-0 items-center justify-center text-(--dt-blue) [&_svg]:size-3.5";
export const dmnSourceText = "truncate";
export const dmnValues =
  "flex min-w-0 flex-1 flex-wrap items-center gap-1.5 @max-[520px]:basis-full";
export const dmnValue =
  "inline-flex h-[26px] min-w-0 items-center gap-1.5 rounded-lg bg-card px-2 text-xs leading-5 text-muted-foreground shadow-xs ring-1 ring-border transition-[background-color,box-shadow,color] duration-(--ui-duration-fast)";
export const dmnValueLabel = "shrink-0";
export const dmnValueText = "truncate font-medium text-card-foreground";
export const dmnFrame =
  "mx-3.5 mt-2.5 overflow-x-auto rounded-lg bg-card ring-1 ring-border/40 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export const dmnTable = "grid w-full";
export const dmnHeadRow =
  "sticky top-0 z-(--ui-z-sticky) grid min-h-[46px] items-stretch border-b border-border bg-card";
export const dmnCorner = "grid place-items-center text-[11px] font-semibold text-muted-foreground";
export const dmnTh =
  "flex min-w-0 flex-col justify-center gap-0.5 px-2.5 py-1.5 text-left leading-4";
export const dmnThLabel = "truncate text-[12.5px] font-medium text-card-foreground";
export const dmnThType = "truncate text-[11px] text-muted-foreground";
export const dmnRow =
  "group/row relative grid min-h-[40px] cursor-pointer items-stretch overflow-hidden border-t border-border/45 text-muted-foreground outline-none transition-[background-color] duration-(--ui-duration-fast) hover:bg-foreground/[.03] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=now]:bg-(--dt-blue)/8 data-[state=hit]:bg-success/10 data-[state=skip]:bg-foreground/[.015]";
export const dmnNum = "grid place-items-center text-xs font-semibold tabular-nums";
export const dmnNumActive = "text-(--dt-blue)";
export const dmnNumHit = "text-(--dt-ok)";
export const dmnCell = "flex min-h-[40px] min-w-0 items-center gap-1.5 px-2.5 py-1.5 text-[13px]";
export const dmnCellDivider = "border-l border-border";
export const dmnNote = "m-0 line-clamp-2 min-w-0 text-xs leading-4 text-muted-foreground";
export const dmnExpr = "min-w-0 truncate text-[13px] text-card-foreground";
export const dmnAny = "text-muted-foreground";
export const dmnChips = "flex min-w-0 items-center gap-1 overflow-hidden";
export const dmnStrChip =
  "inline-flex h-5 max-w-[110px] shrink-0 truncate rounded-md bg-foreground/[.05] px-1.5 text-[11.5px] leading-5 text-card-foreground dark:bg-foreground/[.07]";
export const dmnResult =
  "ml-auto inline-flex size-4 shrink-0 items-center justify-center rounded-sm";
export const dmnResultYes = "bg-success/15 text-success";
export const dmnResultNo = "bg-destructive/12 text-destructive";
export const dmnResultUnknown = "bg-warning/15 text-warning";
export const dmnOut = "inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 text-xs font-medium";
export const dmnOutTone = "rounded-md px-2";
export const dmnOutTones = {
  ok: "bg-success/15 text-success",
  warn: "bg-warning/15 text-warning",
  bad: "bg-destructive/12 text-destructive",
  info: "bg-info/12 text-info",
};
export const dmnOutPlain = "text-card-foreground";
export const dmnOutLogo =
  "inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5";
export const dmnOutText = "min-w-0 truncate";
export const dmnFoot =
  "mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border px-3.5 py-2";
export const dmnResultArea = "flex min-w-0 flex-1 items-center";
export const dmnDecided = "flex min-w-0 flex-wrap items-center gap-1.5";
export const dmnQuiet = "text-xs leading-5 text-muted-foreground";
export const dmnArrow = "text-muted-foreground";
export const dmnDivider = "h-3 w-px shrink-0 bg-border";
export const dmnHistory = "flex shrink-0 items-center gap-1.5";
export const dmnFaceButton =
  "grid size-7 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 font-sans outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";
export const dmnFaceCurrent = "ring-2 ring-(--dt-blue) ring-offset-1 ring-offset-card";
export const dmnFaceStatic = "grid size-7 place-items-center";
export const dmnPopover =
  "absolute z-(--ui-z-popover) grid w-[340px] max-w-[calc(100%-16px)] gap-2 rounded-xl bg-popover p-3 text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border";
export const dmnPopHead = "flex items-center justify-between gap-2";
export const dmnPopTitle = "text-[13px] font-medium text-popover-foreground";
export const dmnPopTag = "rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium";
export const dmnPopTagHit = "bg-success/15 text-success";
export const dmnPopTagMiss = "bg-muted text-muted-foreground";
export const dmnWhyList = "m-0 grid list-none gap-1.5 p-0";
export const dmnWhyRow =
  "grid grid-cols-[minmax(0,72px)_minmax(0,1fr)_auto] items-start gap-2 text-xs leading-5";
export const dmnWhyLabel = "truncate text-muted-foreground";
export const dmnWhyTest = "flex min-w-0 flex-wrap items-center gap-1.5";
export const dmnWhyValue = "font-medium text-card-foreground";
export const dmnWhyExpr =
  "rounded-sm bg-foreground/[.05] px-1.5 py-px text-[11.5px] leading-4 text-muted-foreground dark:bg-foreground/[.07]";
export const dmnPopNote = "m-0 border-t border-border pt-2 text-xs leading-4 text-muted-foreground";
export const dmnEmpty = "grid place-items-center gap-1 px-4 py-10 text-center";
export const dmnEmptyTitle = "text-[13px] font-medium text-card-foreground";
export const dmnEmptyHint = "text-xs text-muted-foreground";
export const dmnSrOnly = "sr-only";

/** 状态着色、容器响应与关键帧动画；所有时长取自 --ui-duration-*。 */
export const decisionTableStyle = `
[data-slot=decision-table] [data-grid-row] { grid-template-columns: var(--dt-cols); }
[data-slot=decision-table] [data-grid-table] { min-width: var(--dt-min-full); }
[data-slot=decision-table] [data-live] {
  background: color-mix(in srgb, var(--dt-blue) 10%, var(--ui-card, var(--card)));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dt-blue) 45%, transparent);
  color: var(--dt-blue);
}
[data-slot=decision-table] [data-live] b { color: var(--dt-blue); }
[data-slot=decision-table] [data-sweep] {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 25%, color-mix(in srgb, var(--dt-ok) 24%, transparent) 50%, transparent 75%);
  transform: translateX(-120%);
}
@container (width < 800px) {
  [data-slot=decision-table] [data-col=note] { display: none; }
  [data-slot=decision-table] [data-grid-row] { grid-template-columns: var(--dt-cols-compact); }
  [data-slot=decision-table] [data-grid-table] { min-width: var(--dt-min-compact); }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-dmn-twinkle { 50% { opacity: .25; } }
  @keyframes matt-dmn-sweep { from { transform: translateX(-120%); } to { transform: translateX(120%); } }
  @keyframes matt-dmn-pop { from { opacity: 0; transform: translateY(2px) scale(.95); } }
  @keyframes matt-dmn-cell { from { opacity: 0; transform: scale(.6); } }
  @keyframes matt-dmn-detail { from { opacity: 0; transform: translateY(-3px); } }
  @keyframes matt-dmn-enter { from { opacity: 0; transform: translateY(3px); } }
  [data-slot=decision-table][data-state=checking] [data-pixel][data-on] {
    animation: matt-dmn-twinkle calc(2 * var(--ui-duration-slow)) var(--ui-ease-in-out) infinite;
  }
  [data-slot=decision-table] [data-sweep] {
    animation: matt-dmn-sweep calc(2 * var(--ui-duration-slow)) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-result-in] {
    animation: matt-dmn-cell var(--ui-duration-fast) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-out-pop] {
    animation: matt-dmn-pop var(--ui-duration-normal) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-detail-card] {
    animation: matt-dmn-detail var(--ui-duration-fast) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-empty-enter] {
    animation: matt-dmn-enter var(--ui-duration-normal) var(--ui-ease-out) both;
  }
}
`;
/** 输入列的数据类型，决定条件如何与请求值比较。 */
export type DecisionInputType = "number" | "string" | "boolean";
/** 请求值可以是字符串、数字、布尔值或缺失。 */
export type DecisionValue = string | number | boolean | null | undefined;
/** 输出徽章的语义色调。 */
export type DecisionOutputTone = "ok" | "warn" | "bad" | "info";
/** DMN 命中策略：唯一、首个、优先级、任意或汇总。 */
export type DecisionHitPolicy = "U" | "F" | "P" | "A" | "C";

export interface DecisionInput {
  id: string;
  label: string;
  type?: DecisionInputType;
  /** 把请求值格式化为请求芯片与明细中的文本。 */
  format?: (value: DecisionValue) => string;
  /** 列宽权重，默认 1。 */
  width?: number;
}

export interface DecisionOutput {
  id: string;
  label: string;
  /** 列宽权重，默认 1。 */
  width?: number;
}

export interface DecisionOutputBadge {
  text: string;
  tone?: DecisionOutputTone;
  logo?: ReactNode;
}

export type DecisionOutputValue = string | DecisionOutputBadge;

export interface DecisionRule {
  id: string;
  /** 输入 id 到 DMN 一元测试的映射；缺失或 "-" 表示任意值。 */
  when: Readonly<Record<string, string>>;
  /** 输出 id 到文本或带色调徽章的映射。 */
  then: Readonly<Record<string, DecisionOutputValue>>;
  note?: string;
}

export interface DecisionRequest {
  id: string;
  name: string;
  photo?: string;
  source?: string;
  sourceLogo?: ReactNode;
  detail?: string;
  values: Readonly<Record<string, DecisionValue>>;
}

export interface DecisionAgent {
  id: string;
  name: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换。 */
export interface DecisionTableData {
  inputs: readonly DecisionInput[];
  outputs: readonly DecisionOutput[];
  rules: readonly DecisionRule[];
  /** 正在判定的请求；id 改变时重新逐行检查。 */
  request?: DecisionRequest;
  /** 页脚中的历史请求头像。 */
  history?: readonly DecisionRequest[];
  hitPolicy?: DecisionHitPolicy;
  agent?: DecisionAgent;
  version?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数。 */
export interface DecisionTableLabels extends DataStateLabels {
  title: string;
  noteColumn: string;
  hitPolicies: Record<DecisionHitPolicy, string>;
  hitPolicyAria: (label: string) => string;
  hitPolicyTitle: (label: string) => string;
  agentAria: (name: string) => string;
  ruleCount: (count: number) => string;
  unknownRequest: string;
  ruleNumber: (index: number) => string;
  ruleMatched: (index: number) => string;
  ruleMissed: (index: number) => string;
  ruleMatchesTag: string;
  ruleMissesTag: string;
  anyCondition: string;
  checkingRule: (current: number, total: number) => string;
  noRules: string;
  noRequest: string;
  noRuleMatched: string;
  matchedSingle: (index: number) => string;
  matchedMultiple: (indices: readonly number[]) => string;
  matchedAnnouncement: (ruleLabel: string) => string;
  recent: string;
  checkAgainAria: (name: string) => string;
  truthTrue: string;
  truthFalse: string;
  truthUnknown: string;
}

export interface DecisionTableBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 决策名称，显示在卡片头部；省略时取 labels.title。 */
  name?: string;
  hitPolicy?: DecisionHitPolicy;
  agent?: DecisionAgent;
  version?: string;
  /** 受控打开的规则明细索引；null 表示关闭。 */
  openRule?: number | null;
  /** 非受控初始打开的规则明细索引。 */
  defaultOpenRule?: number | null;
  /** 打开或关闭规则明细卡片时触发。 */
  onOpenRuleChange?: (index: number | null) => void;
  /** 点击页脚历史头像时触发；未提供时头像为静态展示。 */
  onPick?: (requestId: string) => void;
  /** 一次检查结束时调用，参数为命中的规则 id 列表。 */
  onDecide?: (ruleIds: string[]) => void;
  /** 每条规则检查耗时（毫秒），默认 420；0 或减少动态效果时立即显示结果。 */
  pace?: number;
  /** 覆盖默认请求值格式化（当输入列未定义 format 时生效）。 */
  formatValue?: (value: DecisionValue, input: DecisionInput) => string;
  /** 覆盖组件内部文案与状态文案。 */
  labels?: Partial<DecisionTableLabels>;
}

export type DecisionTableProps<TSource = DecisionTableData> = DecisionTableBaseProps &
  DataSourceProps<DecisionTableData, TSource>;
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table/row/cell 语义 */
/**
 * DecisionTable 的单元格、输出徽章、结果标记与表头。
 */

const ConditionDisplay = ({ cell }: { cell: ConditionCell }) => {
  if (cell.any) return <span className={dmnAny}>–</span>;
  if (cell.chips) {
    return (
      <span className={dmnChips}>
        {cell.chips.map((chip, index) => (
          <span key={`${chip}-${index}`} className={dmnStrChip} dir="auto">
            {chip}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={dmnExpr} dir="ltr" title={cell.display}>
      {cell.display}
    </span>
  );
};

const RuleOutput = ({ value }: { value: DecisionOutputValue | undefined }) => {
  if (value === undefined || value === null) return <span className={dmnAny}>–</span>;
  const item: DecisionOutputBadge = typeof value === "string" ? { text: value } : value;
  const tone = item.tone;
  return (
    <span className={cn(dmnOut, tone && dmnOutTone, tone ? dmnOutTones[tone] : dmnOutPlain)}>
      {item.logo !== undefined && item.logo !== null && (
        <span className={dmnOutLogo} aria-hidden="true">
          {item.logo}
        </span>
      )}
      <span className={dmnOutText} dir="auto">
        {item.text}
      </span>
    </span>
  );
};

const ResultMark = ({
  result,
  labels,
  animate = false,
}: {
  result: Truth;
  labels: DecisionTableLabels;
  animate?: boolean;
}) => {
  const Icon = result === "true" ? Check : result === "false" ? X : CircleHelp;
  const aria =
    result === "true"
      ? labels.truthTrue
      : result === "false"
        ? labels.truthFalse
        : labels.truthUnknown;
  return (
    <span
      role="img"
      aria-label={aria}
      data-result={result}
      data-result-in={animate ? "" : undefined}
      className={cn(
        dmnResult,
        result === "true" ? dmnResultYes : result === "false" ? dmnResultNo : dmnResultUnknown,
      )}
    >
      <Icon size={result === "unknown" ? 10 : 9} strokeWidth={3} aria-hidden="true" />
    </span>
  );
};

const TableHead = ({
  inputs,
  outputs,
  hitPolicy,
  labels,
}: {
  inputs: readonly DecisionInput[];
  outputs: readonly DecisionOutput[];
  hitPolicy: DecisionHitPolicy;
  labels: DecisionTableLabels;
}) => (
  <div className={dmnHeadRow} role="row" data-grid-row="">
    <span
      role="columnheader"
      aria-label={labels.hitPolicyAria(labels.hitPolicies[hitPolicy])}
      className={dmnCorner}
    >
      {hitPolicy}
    </span>
    {inputs.map((input) => (
      <span key={input.id} role="columnheader" className={dmnTh}>
        <b className={dmnThLabel} dir="auto">
          {input.label}
        </b>
        <span className={dmnThType}>{input.type ?? "string"}</span>
      </span>
    ))}
    {outputs.map((output, index) => (
      <span
        key={output.id}
        role="columnheader"
        className={cn(dmnTh, index === 0 && dmnCellDivider)}
      >
        <b className={dmnThLabel} dir="auto">
          {output.label}
        </b>
      </span>
    ))}
    <span role="columnheader" className={dmnTh} data-col="note">
      <b className={dmnThLabel}>{labels.noteColumn}</b>
    </span>
  </div>
);
type Truth = "true" | "false" | "unknown";
type CompareOp = "eq" | "ne" | "gt" | "gte" | "lt" | "lte";
type LeafMatcher =
  | { type: "string"; value: string }
  | { type: "boolean"; value: boolean }
  | { type: "compare"; op: CompareOp; value: number }
  | {
      type: "range";
      min: number;
      max: number;
      lowerInclusive: boolean;
      upperInclusive: boolean;
    };
type Matcher =
  | { type: "any" }
  | { type: "invalid" }
  | { type: "or"; items: Matcher[] }
  | { type: "not"; item: Matcher }
  | LeafMatcher;

const MAX_CONDITION_LENGTH = 512;
const ANY_TOKENS: Record<string, true> = { "-": true, "–": true, "—": true, "*": true };
const NUMBER_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
const RANGE_PATTERN =
  /^([[(])\s*([+-]?(?:\d+\.?\d*|\.\d+))\s*\.\.\s*([+-]?(?:\d+\.?\d*|\.\d+))\s*([\])])$/;
const COMPARE_PATTERN = /^(<=|>=|!=|<>|==|=|<|>|≤|≥|≠)\s*([+-]?(?:\d+\.?\d*|\.\d+))$/;
const NOT_PATTERN = /^not\s*\(([\s\S]*)\)$/i;
const COMPARE_OPERATORS: Record<string, CompareOp> = {
  "<": "lt",
  "<=": "lte",
  "≤": "lte",
  ">": "gt",
  ">=": "gte",
  "≥": "gte",
  "=": "eq",
  "==": "eq",
  "!=": "ne",
  "<>": "ne",
  "≠": "ne",
};
const PRETTY_OPERATORS: Record<string, string> = {
  "<=": "≤",
  "≤": "≤",
  ">=": "≥",
  "≥": "≥",
  "!=": "≠",
  "<>": "≠",
  "≠": "≠",
  "==": "=",
  "=": "=",
};
const COMPARE_FUNCTIONS: Record<CompareOp, (left: number, right: number) => boolean> = {
  eq: (left, right) => left === right,
  ne: (left, right) => left !== right,
  gt: (left, right) => left > right,
  gte: (left, right) => left >= right,
  lt: (left, right) => left < right,
  lte: (left, right) => left <= right,
};

function parseNumber(text: string): number | null {
  if (!NUMBER_PATTERN.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

function bracketDelta(char: string): number {
  if (char === "(" || char === "[") return 1;
  if (char === ")" || char === "]") return -1;
  return 0;
}

function isAnyText(text: string): boolean {
  return text.length === 0 || Object.hasOwn(ANY_TOKENS, text);
}

function skipQuoted(text: string, start: number): number {
  const quote = text[start];
  let index = start + 1;
  while (index < text.length) {
    const char = text[index]!;
    if (char === "\\") {
      index += 2;
      continue;
    }
    if (char === quote) return index + 1;
    index += 1;
  }
  return -1;
}

/** 按顶层逗号切分，忽略引号、括号与转义字符内部的逗号；语法不平衡时返回 null。 */
function splitTopLevel(text: string): string[] | null {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    if (char === '"' || char === "'") {
      const end = skipQuoted(text, index);
      if (end < 0) return null;
      index = end - 1;
      continue;
    }
    if (char === "," && depth === 0) {
      parts.push(text.slice(start, index).trim());
      start = index + 1;
      continue;
    }
    depth += bracketDelta(char);
    if (depth < 0) return null;
  }
  if (depth !== 0) return null;
  parts.push(text.slice(start).trim());
  return parts;
}

function parseQuoted(text: string): Matcher | null {
  const quote = text[0];
  if (quote !== '"' && quote !== "'") return null;
  if (text.length < 2 || text.at(-1) !== quote) return { type: "invalid" };
  let value = "";
  for (let index = 1; index < text.length - 1; index += 1) {
    const char = text[index]!;
    if (char === "\\") {
      index += 1;
      if (index >= text.length - 1) return { type: "invalid" };
      value += text[index]!;
    } else if (char === quote) {
      return { type: "invalid" };
    } else {
      value += char;
    }
  }
  return { type: "string", value };
}

function matchRange(text: string): Matcher | null {
  const match = RANGE_PATTERN.exec(text);
  if (!match) return null;
  const min = parseNumber(match[2]!);
  const max = parseNumber(match[3]!);
  if (min === null || max === null || min > max) return { type: "invalid" };
  return {
    type: "range",
    min,
    max,
    lowerInclusive: match[1] === "[",
    upperInclusive: match[4] === "]",
  };
}

function matchCompare(text: string): Matcher | null {
  const match = COMPARE_PATTERN.exec(text);
  if (!match) return null;
  const op = COMPARE_OPERATORS[match[1]!];
  const value = parseNumber(match[2]!);
  if (!op || value === null) return { type: "invalid" };
  return { type: "compare", op, value };
}

function isBareString(text: string): boolean {
  if (text.length === 0 || text.length > 120) return false;
  return !/[()[\]{}<>=!,]/.test(text);
}

function parseAtom(text: string): Matcher {
  const range = matchRange(text);
  if (range) return range;
  const compare = matchCompare(text);
  if (compare) return compare;
  if (/^true$/i.test(text)) return { type: "boolean", value: true };
  if (/^false$/i.test(text)) return { type: "boolean", value: false };
  const quoted = parseQuoted(text);
  if (quoted) return quoted;
  const number = parseNumber(text);
  if (number !== null) return { type: "compare", op: "eq", value: number };
  if (isAnyText(text) || text.toLowerCase() === "any") return { type: "any" };
  if (isBareString(text)) return { type: "string", value: text };
  return { type: "invalid" };
}

function parseItem(text: string, depth: number): Matcher {
  const trimmed = text.trim();
  if (trimmed.length === 0) return { type: "invalid" };
  const negated = NOT_PATTERN.exec(trimmed);
  if (!negated) return parseAtom(trimmed);
  const inner = negated[1]!.trim();
  if (inner.length === 0) return { type: "invalid" };
  return { type: "not", item: parseCondition(inner, depth + 1) };
}

function isInvalidMatcher(item: Matcher): boolean {
  return item.type === "invalid";
}

function parseCondition(raw: string | undefined, depth = 0): Matcher {
  if (raw === undefined) return { type: "any" };
  const text = String(raw).trim();
  if (isAnyText(text)) return { type: "any" };
  if (depth > 3 || text.length > MAX_CONDITION_LENGTH) return { type: "invalid" };
  const parts = splitTopLevel(text);
  if (parts === null) return { type: "invalid" };
  if (parts.length === 1) return parseItem(text, depth);
  const items = parts.map((part) => parseItem(part, depth + 1));
  return items.some(isInvalidMatcher) ? { type: "invalid" } : { type: "or", items };
}

function stringChips(node: Matcher): string[] | null {
  if (node.type === "string") return [node.value];
  if (node.type !== "or") return null;
  const values: string[] = [];
  for (const item of node.items) {
    if (item.type !== "string") return null;
    values.push(item.value);
  }
  return values.length > 0 ? values : null;
}

function negateTruth(value: Truth): Truth {
  if (value === "unknown") return "unknown";
  return value === "true" ? "false" : "true";
}

function evaluateOr(items: Matcher[], value: DecisionValue): Truth {
  let unknown = false;
  for (const item of items) {
    const result = evaluateMatcher(item, value);
    if (result === "true") return "true";
    if (result === "unknown") unknown = true;
  }
  return unknown ? "unknown" : "false";
}

function evaluateString(expected: string, value: DecisionValue): Truth {
  if (typeof value === "object" || value === null || value === undefined) return "unknown";
  return String(value) === expected ? "true" : "false";
}

function evaluateBoolean(expected: boolean, value: DecisionValue): Truth {
  if (typeof value === "boolean") return value === expected ? "true" : "false";
  if (typeof value !== "string") return "unknown";
  const normalized = value.trim().toLowerCase();
  if (normalized !== "true" && normalized !== "false") return "unknown";
  return (normalized === "true") === expected ? "true" : "false";
}

function toNumber(value: DecisionValue): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  return parseNumber(value.trim());
}

function evaluateNumeric(
  node: Extract<LeafMatcher, { type: "compare" | "range" }>,
  numeric: number,
): Truth {
  if (node.type === "compare") {
    return COMPARE_FUNCTIONS[node.op](numeric, node.value) ? "true" : "false";
  }
  const lower = node.lowerInclusive ? numeric >= node.min : numeric > node.min;
  const upper = node.upperInclusive ? numeric <= node.max : numeric < node.max;
  return lower && upper ? "true" : "false";
}

function evaluateLeaf(node: LeafMatcher, value: DecisionValue): Truth {
  if (node.type === "string") return evaluateString(node.value, value);
  if (node.type === "boolean") return evaluateBoolean(node.value, value);
  if (value === null || value === undefined) return "unknown";
  const numeric = toNumber(value);
  return numeric === null ? "unknown" : evaluateNumeric(node, numeric);
}

function evaluateMatcher(node: Matcher, value: DecisionValue): Truth {
  if (node.type === "any") return "true";
  if (node.type === "invalid") return "unknown";
  if (node.type === "not") return negateTruth(evaluateMatcher(node.item, value));
  if (node.type === "or") return evaluateOr(node.items, value);
  return evaluateLeaf(node, value);
}

/** 把用户书写的比较符号规范化为界面展示形式。 */
function prettifyCondition(raw: string): string {
  const text = raw.trim().replace(/\s+/g, " ");
  const match = /^(<=|>=|!=|<>|==|=|<|>|≤|≥|≠)\s*(.+)$/.exec(text);
  if (!match) return text;
  const operator = PRETTY_OPERATORS[match[1]!] ?? match[1]!;
  return `${operator} ${match[2]!.trim()}`;
}
interface ConditionCell {
  input: DecisionInput;
  label: string;
  any: boolean;
  chips: string[] | null;
  display: string;
  formatted: string;
  result: Truth;
  value: DecisionValue;
}

interface RuleEvaluation {
  rule: DecisionRule;
  cells: ConditionCell[];
  firstFail: number;
  matched: boolean;
}

/** 把请求值格式化为请求芯片与明细卡片中的文本。 */
function formatRequestValue(
  input: DecisionInput,
  value: DecisionValue,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): string {
  if (value === null || value === undefined) return "–";
  const formatter =
    input.format ?? (formatValue ? (v: DecisionValue) => formatValue(v, input) : undefined);
  if (formatter) {
    try {
      const formatted = formatter(value);
      if (formatted !== null && formatted !== undefined) return String(formatted);
    } catch {
      // 格式化函数出错时退回原始文本，避免阻断整张表。
    }
  }
  return String(value);
}

/** 对单条规则的全部输入列求值；缺失的条件视为通配，缺失的请求值得到 unknown。 */
function evaluateRule(
  inputs: readonly DecisionInput[],
  rule: DecisionRule,
  request: DecisionRequest,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): RuleEvaluation {
  const cells = inputs.map((input): ConditionCell => {
    const hasCondition = Object.hasOwn(rule.when, input.id);
    const raw = hasCondition ? rule.when[input.id] : undefined;
    const parsed = parseCondition(raw);
    const hasValue = Object.hasOwn(request.values, input.id);
    const value = hasValue ? request.values[input.id] : undefined;
    const result = evaluateMatcher(parsed, value);
    const any = parsed.type === "any";
    const chips = any ? null : stringChips(parsed);
    const display = any ? "–" : (chips?.join(", ") ?? prettifyCondition(String(raw ?? "")));
    return {
      input,
      label: input.label,
      any,
      chips,
      display,
      formatted: formatRequestValue(input, value, formatValue),
      result,
      value,
    };
  });
  const firstFail = cells.findIndex((cell) => cell.result !== "true");
  return { rule, cells, firstFail, matched: firstFail === -1 };
}

function evaluateRules(
  inputs: readonly DecisionInput[],
  rules: readonly DecisionRule[],
  request: DecisionRequest | undefined,
  formatValue?: (value: DecisionValue, input: DecisionInput) => string,
): RuleEvaluation[] {
  const safeRequest: DecisionRequest = request ?? { id: "", name: "", values: {} };
  return rules.map((rule) => evaluateRule(inputs, rule, safeRequest, formatValue));
}
function statusMessage(
  phase: CheckSnapshot["phase"],
  active: number | null,
  total: number,
  labels: DecisionTableLabels,
): string {
  if (total === 0) return labels.noRules;
  if (phase === "checking") {
    const current = Math.min(Math.max((active ?? 0) + 1, 1), total);
    return labels.checkingRule(current, total);
  }
  if (phase === "idle") return labels.noRequest;
  return labels.noRuleMatched;
}

interface DecisionStatusProps {
  phase: CheckSnapshot["phase"];
  active: number | null;
  total: number;
  rows: readonly RowState[];
  evaluations: readonly RuleEvaluation[];
  outputs: readonly DecisionOutput[];
  labels: DecisionTableLabels;
}

const DecisionStatus = ({
  phase,
  active,
  total,
  rows,
  evaluations,
  outputs,
  labels,
}: DecisionStatusProps) => {
  const matched = evaluations
    .map((evaluation, index) => ({ evaluation, index }))
    .filter((item) => rows[item.index] === "hit");
  if (phase !== "done" || matched.length === 0) {
    return (
      <output className={dmnResultArea} aria-live="polite" aria-atomic="true">
        <span className={dmnQuiet}>{statusMessage(phase, active, total, labels)}</span>
      </output>
    );
  }
  const numbers = matched.map((item) => item.index + 1);
  const ruleLabel =
    numbers.length === 1 ? labels.matchedSingle(numbers[0]!) : labels.matchedMultiple(numbers);
  return (
    <output className={dmnResultArea} aria-live="polite" aria-atomic="true">
      <span className={dmnDecided} aria-hidden="true">
        <span className={dmnQuiet}>{ruleLabel}</span>
        <span className={dmnArrow} aria-hidden="true">
          →
        </span>
        {matched.map((item, matchIndex) => (
          <span
            key={item.evaluation.rule.id}
            className="inline-flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {matchIndex > 0 && <span className={dmnDivider} aria-hidden="true" />}
            {outputs.map((output) => (
              <RuleOutput key={output.id} value={item.evaluation.rule.then?.[output.id]} />
            ))}
          </span>
        ))}
      </span>
      <span className={dmnSrOnly}>{labels.matchedAnnouncement(ruleLabel)}</span>
    </output>
  );
};

const HistoryFaces = ({
  history,
  currentRequestId,
  labels,
  onPick,
}: {
  history?: readonly DecisionRequest[];
  currentRequestId?: string;
  labels: DecisionTableLabels;
  onPick?: (requestId: string) => void;
}) => {
  if (!history || history.length === 0) return null;
  return (
    <div className={dmnHistory} data-slot="decision-history">
      <span className={dmnQuiet}>{labels.recent}</span>
      {history.map((item) => {
        const current = item.id === currentRequestId;
        if (!onPick) {
          return (
            <span
              key={item.id}
              className={cn(dmnFaceStatic, current && dmnFaceCurrent)}
              title={item.name}
            >
              <Face request={item} small />
            </span>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            className={cn(dmnFaceButton, current && dmnFaceCurrent)}
            aria-label={labels.checkAgainAria(item.name)}
            title={item.name}
            onClick={() => onPick(item.id)}
          >
            <Face request={item} small />
          </button>
        );
      })}
    </div>
  );
};

interface DecisionFooterProps {
  phase: CheckSnapshot["phase"];
  active: number | null;
  rows: readonly RowState[];
  total: number;
  evaluations: readonly RuleEvaluation[];
  outputs: readonly DecisionOutput[];
  history?: readonly DecisionRequest[];
  currentRequestId?: string;
  labels: DecisionTableLabels;
  onPick?: (requestId: string) => void;
}

const DecisionFooter = (props: DecisionFooterProps) => (
  <footer data-slot="decision-footer" className={dmnFoot}>
    <DecisionStatus
      phase={props.phase}
      active={props.active}
      total={props.total}
      rows={props.rows}
      evaluations={props.evaluations}
      outputs={props.outputs}
      labels={props.labels}
    />
    <HistoryFaces
      history={props.history}
      currentRequestId={props.currentRequestId}
      labels={props.labels}
      onPick={props.onPick}
    />
  </footer>
);
const PIXEL_PATTERN = [true, true, true, false, true, false, true, true, true];

/** 头部 3×3 像素标记；检查期间由根节点 data-state=checking 触发闪烁。 */
const AgentMark = ({ agent, labels }: { agent?: DecisionAgent; labels: DecisionTableLabels }) => (
  <span
    role={agent ? "img" : undefined}
    aria-label={agent ? labels.agentAria(agent.name) : undefined}
    aria-hidden={agent ? undefined : true}
    title={agent?.name}
    className={dmnMark}
  >
    {PIXEL_PATTERN.map((on, index) => (
      <i
        key={index}
        data-pixel=""
        data-on={on ? "" : undefined}
        className={on ? dmnPixelOn : dmnPixelOff}
        style={{
          animationDelay: `calc(var(--ui-duration-fast) * ${Math.floor(index / 3) + (index % 3)})`,
        }}
      />
    ))}
  </span>
);

const DecisionHeader = ({
  name,
  version,
  ruleCount,
  hitPolicy,
  agent,
  labels,
}: {
  name?: string;
  version?: string;
  ruleCount: number;
  hitPolicy: DecisionHitPolicy;
  agent?: DecisionAgent;
  labels: DecisionTableLabels;
}) => {
  const policyText = labels.hitPolicies[hitPolicy];
  return (
    <header data-slot="decision-header" className={dmnHead}>
      <AgentMark agent={agent} labels={labels} />
      <span className={dmnName} dir="auto">
        {name || labels.title}
      </span>
      {version && <span className={dmnVersion}>{version}</span>}
      <span className={dmnMeta}>{labels.ruleCount(ruleCount)}</span>
      <span className={dmnPolicy} title={labels.hitPolicyTitle(policyText)}>
        <b className={dmnPolicyCode}>{hitPolicy}</b>
        <span>{policyText}</span>
      </span>
    </header>
  );
};

function initialsOf(name: string): string {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

function isSafePhoto(source?: string): source is string {
  if (!source || /[\s"'<>]/.test(source)) return false;
  if (source.startsWith("/") && !source.startsWith("//")) return true;
  if (source.startsWith("./") || source.startsWith("../")) return true;
  return /^https?:\/\//i.test(source);
}

const Face = ({
  request,
  small = false,
}: {
  request: Pick<DecisionRequest, "name" | "photo">;
  small?: boolean;
}) => (
  <span
    data-initials={initialsOf(request.name)}
    className={cn(dmnAvatar, small && dmnAvatarSmall, "before:content-[attr(data-initials)]")}
    aria-hidden="true"
  >
    {isSafePhoto(request.photo) && (
      <img
        src={request.photo}
        alt=""
        className={dmnAvatarImage}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    )}
  </span>
);

const RequestBar = ({
  request,
  inputs,
  liveInput,
  labels,
  formatValue,
}: {
  request: DecisionRequest;
  inputs: readonly DecisionInput[];
  liveInput: number | null;
  labels: DecisionTableLabels;
  formatValue?: (value: DecisionValue, input: DecisionInput) => string;
}) => {
  const values = request.values ?? {};
  return (
    <div className={dmnRequest} data-slot="decision-request">
      <RequestIdentity request={request} fallbackName={labels.unknownRequest} />
      <div className={dmnValues}>
        {inputs.map((input, index) => {
          const value = Object.hasOwn(values, input.id) ? values[input.id] : undefined;
          return (
            <span
              key={input.id}
              className={dmnValue}
              data-slot="decision-value"
              data-live={liveInput === index ? "" : undefined}
            >
              <span className={dmnValueLabel}>{input.label}</span>
              <b className={dmnValueText}>{formatRequestValue(input, value, formatValue)}</b>
            </span>
          );
        })}
      </div>
    </div>
  );
};

function RequestIdentity({
  request,
  fallbackName,
}: {
  request: DecisionRequest;
  fallbackName: string;
}) {
  return (
    <div className={dmnWho}>
      <Face key={request.photo ?? request.id} request={request} />
      <span className={dmnWhoText}>
        <b className={dmnRequestName} dir="auto">
          {request.name || fallbackName}
        </b>
        {(request.source || request.detail) && (
          <span className={dmnSource}>
            {request.source && (
              <>
                <span className={dmnSourceLogo} aria-hidden>
                  {request.sourceLogo ?? <Globe size={14} />}
                </span>
                <span className={dmnSourceText}>{request.source}</span>
              </>
            )}
            {request.detail && <span className={dmnSourceText}>{request.detail}</span>}
          </span>
        )}
      </span>
    </div>
  );
}
type RowAction = number | "activate" | "escape" | null;

function rowAction(key: string, index: number, count: number): RowAction {
  if (key === "ArrowDown") return Math.min(index + 1, count - 1);
  if (key === "ArrowUp") return Math.max(index - 1, 0);
  if (key === "Home") return 0;
  if (key === "End") return Math.max(0, count - 1);
  if (key === "Enter" || key === " ") return "activate";
  if (key === "Escape") return "escape";
  return null;
}

function useOutsideClose(
  rootRef: RefObject<HTMLElement | null>,
  activeOpen: number | null,
  close: () => void,
) {
  useEffect(() => {
    if (activeOpen === null) return;
    const handle = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      const inside = target instanceof Element && target.closest("[data-row], [data-detail-card]");
      if (rootRef.current?.contains(target) && inside) return;
      close();
    };
    document.addEventListener("pointerdown", handle);
    return () => document.removeEventListener("pointerdown", handle);
  }, [activeOpen, close, rootRef]);
}

interface RuleInteractionOptions {
  rootRef: RefObject<HTMLElement | null>;
  count: number;
  openRule?: number | null;
  defaultOpenRule?: number | null;
  onOpenRuleChange?: (index: number | null) => void;
}

function useOpenState(
  count: number,
  openRule: number | null | undefined,
  defaultOpenRule: number | null,
  onOpenRuleChange?: (index: number | null) => void,
) {
  const [innerOpen, setInnerOpen] = useState<number | null>(defaultOpenRule);
  const rawOpen = openRule !== undefined ? openRule : innerOpen;
  const activeOpen = rawOpen !== null && rawOpen >= 0 && rawOpen < count ? rawOpen : null;
  const setOpen = useCallback(
    (next: number | null) => {
      if (openRule === undefined) setInnerOpen(next);
      onOpenRuleChange?.(next);
    },
    [openRule, onOpenRuleChange],
  );
  return { activeOpen, setOpen };
}

function useRuleInteraction({
  rootRef,
  count,
  openRule,
  defaultOpenRule = null,
  onOpenRuleChange,
}: RuleInteractionOptions) {
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [tabStop, setTabStop] = useState(0);
  const { activeOpen, setOpen } = useOpenState(count, openRule, defaultOpenRule, onOpenRuleChange);
  const safeTabStop = Math.min(tabStop, Math.max(0, count - 1));
  const close = useCallback(() => setOpen(null), [setOpen]);
  useOutsideClose(rootRef, activeOpen, close);

  const activate = useCallback(
    (index: number) => {
      setOpen(activeOpen === index ? null : index);
      setTabStop(index);
    },
    [activeOpen, setOpen],
  );
  const focusRow = (index: number) => {
    const next = Math.min(Math.max(index, 0), Math.max(0, count - 1));
    setTabStop(next);
    rowRefs.current[next]?.focus();
  };
  const registerRow = useCallback((index: number, node: HTMLDivElement | null) => {
    rowRefs.current[index] = node;
  }, []);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    const action = rowAction(event.key, index, count);
    if (action === null) return;
    event.preventDefault();
    if (action === "activate") return activate(index);
    if (action === "escape") {
      if (activeOpen !== null) setOpen(null);
      return;
    }
    const next = Math.min(Math.max(action, 0), Math.max(0, count - 1));
    setTabStop(next);
    if (activeOpen !== null) setOpen(next);
    rowRefs.current[next]?.focus();
  };
  return { activeOpen, activate, handleKeyDown, safeTabStop, focusRow, registerRow };
}
const EMPTY_INPUTS: readonly DecisionInput[] = [];
const EMPTY_OUTPUTS: readonly DecisionOutput[] = [];
const EMPTY_RULES: readonly DecisionRule[] = [];

const HIT_POLICY_LABELS: Record<DecisionHitPolicy, string> = {
  U: "Unique",
  F: "First",
  P: "Priority",
  A: "Any",
  C: "Collect",
};

const DEFAULT_DECISION_TABLE_LABELS: DecisionTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Decision table",
  noteColumn: "Note",
  hitPolicies: HIT_POLICY_LABELS,
  hitPolicyAria: (label) => `Hit policy ${label}`,
  hitPolicyTitle: (label) => `Hit policy: ${label}`,
  agentAria: (name) => `Agent: ${name}`,
  ruleCount: (count) => `${count} ${count === 1 ? "rule" : "rules"}`,
  unknownRequest: "Unknown request",
  ruleNumber: (index) => `Rule ${index}`,
  ruleMatched: (index) => `Rule ${index}, matched`,
  ruleMissed: (index) => `Rule ${index}, did not match`,
  ruleMatchesTag: "Matches",
  ruleMissesTag: "Doesn't match",
  anyCondition: "any",
  checkingRule: (current, total) => `Checking rule ${current} of ${total}…`,
  noRules: "No rules",
  noRequest: "No request",
  noRuleMatched: "No rule matched",
  matchedSingle: (index) => `Rule ${index}`,
  matchedMultiple: (indices) => `Rules ${indices.join(", ")}`,
  matchedAnnouncement: (ruleLabel) => `${ruleLabel} matched`,
  recent: "Recent",
  checkAgainAria: (name) => `Check ${name} again`,
  truthTrue: "true",
  truthFalse: "false",
  truthUnknown: "unknown",
};

function mergeDecisionLabels(overrides?: Partial<DecisionTableLabels>): DecisionTableLabels {
  if (!overrides) return DEFAULT_DECISION_TABLE_LABELS;
  return {
    ...DEFAULT_DECISION_TABLE_LABELS,
    ...overrides,
    hitPolicies: {
      ...DEFAULT_DECISION_TABLE_LABELS.hitPolicies,
      ...overrides.hitPolicies,
    },
  };
}

function resolvePolicy(policy: DecisionHitPolicy | undefined): DecisionHitPolicy {
  if (policy && Object.hasOwn(HIT_POLICY_LABELS, policy)) return policy;
  return "F";
}

function trackWeight(width: number | undefined): number {
  if (width === undefined) return 1;
  return Number.isFinite(width) && width > 0 ? Math.max(0.25, width) : 1;
}

function buildDecisionGrid(
  inputs: readonly DecisionInput[],
  outputs: readonly DecisionOutput[],
): CSSProperties {
  const inputTracks = inputs.map((input) => `minmax(84px, ${trackWeight(input.width)}fr)`);
  const outputTracks = outputs.map((output) => `minmax(96px, ${trackWeight(output.width)}fr)`);
  const compact = ["34px", ...inputTracks, ...outputTracks];
  const full = [...compact, "minmax(140px, 1.25fr)"];
  const compactMin = 34 + inputs.length * 84 + outputs.length * 96;
  return {
    "--dt-cols": full.join(" "),
    "--dt-cols-compact": compact.join(" "),
    "--dt-min-full": `${compactMin + 140}px`,
    "--dt-min-compact": `${compactMin}px`,
  } as CSSProperties;
}

function liveInputIndex(
  snapshot: CheckSnapshot,
  evaluations: readonly RuleEvaluation[],
): number | null {
  if (snapshot.phase !== "checking") return null;
  const index = snapshot.active ?? 0;
  const evaluation = evaluations[index];
  if (!evaluation || snapshot.rows[index] !== "now") return null;
  const revealed = snapshot.revealed[index] ?? 0;
  const stopAt = evaluation.matched
    ? evaluation.cells.length
    : Math.max(0, evaluation.firstFail + 1);
  return revealed < stopAt ? revealed : null;
}

const EMPTY_TABLE_DATA = {
  inputs: EMPTY_INPUTS,
  outputs: EMPTY_OUTPUTS,
  rules: EMPTY_RULES,
  request: undefined,
  history: undefined,
  hitPolicy: undefined,
  agent: undefined,
  version: undefined,
};

function normalizeTableData(adapted: DecisionTableData | undefined) {
  if (!adapted) return EMPTY_TABLE_DATA;
  return {
    inputs: adapted.inputs,
    outputs: adapted.outputs,
    rules: adapted.rules,
    request: adapted.request,
    history: adapted.history,
    hitPolicy: adapted.hitPolicy,
    agent: adapted.agent,
    version: adapted.version,
  };
}
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table/row/cell 语义 */
/**
 * DecisionTable 的规则行与明细浮层。
 */

function rowStatusLabel(index: number, state: RowState, labels: DecisionTableLabels): string {
  const n = index + 1;
  if (state === "hit") return labels.ruleMatched(n);
  if (state === "miss") return labels.ruleMissed(n);
  return labels.ruleNumber(n);
}

function revealedResult(
  state: RowState,
  revealed: number,
  cellIndex: number,
  cell: ConditionCell,
): Truth | null {
  if (state === "hit") return cell.result;
  if (state === "miss" || state === "now") {
    return cellIndex < revealed ? cell.result : null;
  }
  return null;
}

const RuleCells = ({
  evaluation,
  state,
  revealed,
  labels,
}: {
  evaluation: RuleEvaluation;
  state: RowState;
  revealed: number;
  labels: DecisionTableLabels;
}) => (
  <>
    {evaluation.cells.map((cell, cellIndex) => {
      const result = revealedResult(state, revealed, cellIndex, cell);
      return (
        <span key={cell.input.id} role="cell" className={dmnCell} data-kind="in">
          <ConditionDisplay cell={cell} />
          {result && <ResultMark result={result} labels={labels} animate />}
        </span>
      );
    })}
  </>
);

const RowDecor = ({ state }: { state: RowState }) => {
  if (state !== "now" && state !== "hit") return null;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-[3px]",
          state === "now" ? "bg-(--dt-blue)" : "bg-(--dt-ok)",
        )}
      />
      {state === "hit" && <span data-sweep="" aria-hidden="true" />}
    </>
  );
};

interface RuleRowProps {
  index: number;
  evaluation: RuleEvaluation;
  outputs: readonly DecisionOutput[];
  state: RowState;
  revealed: number;
  tabbable: boolean;
  open: boolean;
  detailId?: string;
  labels: DecisionTableLabels;
  onActivate: (index: number) => void;
  onFocus: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, index: number) => void;
  registerRow: (index: number, node: HTMLDivElement | null) => void;
}

const RuleRow = (props: RuleRowProps) => {
  const { index, evaluation, outputs, state, revealed, tabbable, open, detailId, labels } = props;
  const numberClass = cn(dmnNum, state === "now" && dmnNumActive, state === "hit" && dmnNumHit);
  return (
    <div
      ref={(node) => props.registerRow(index, node)}
      role="row"
      aria-label={rowStatusLabel(index, state, labels)}
      aria-describedby={open ? detailId : undefined}
      tabIndex={tabbable ? 0 : -1}
      data-row={index}
      data-state={state}
      data-open={open ? "" : undefined}
      data-grid-row=""
      className={dmnRow}
      onClick={() => props.onActivate(index)}
      onFocus={() => props.onFocus(index)}
      onKeyDown={(event) => props.onKeyDown(event, index)}
    >
      <RowDecor state={state} />
      <span role="cell" className={numberClass}>
        {index + 1}
      </span>
      <RuleCells evaluation={evaluation} state={state} revealed={revealed} labels={labels} />
      {outputs.map((output, outputIndex) => (
        <span
          key={output.id}
          role="cell"
          data-kind="out"
          data-out-pop={state === "hit" ? "" : undefined}
          className={cn(dmnCell, outputIndex === 0 && dmnCellDivider)}
        >
          <RuleOutput value={evaluation.rule.then?.[output.id]} />
        </span>
      ))}
      <span role="cell" data-col="note" data-kind="note" className={dmnCell}>
        {evaluation.rule.note && (
          <span className={dmnNote} dir="auto">
            {evaluation.rule.note}
          </span>
        )}
      </span>
    </div>
  );
};

const WhyRow = ({ cell, labels }: { cell: ConditionCell; labels: DecisionTableLabels }) => (
  <li className={dmnWhyRow}>
    <span className={dmnWhyLabel} dir="auto">
      {cell.label}
    </span>
    <span className={dmnWhyTest}>
      <b className={dmnWhyValue}>{cell.formatted}</b>
      {cell.any ? (
        <span className={dmnAny}>{labels.anyCondition}</span>
      ) : cell.chips ? (
        cell.chips.map((chip, chipIndex) => (
          <span key={`${chip}-${chipIndex}`} className={dmnStrChip} dir="auto">
            {chip}
          </span>
        ))
      ) : (
        <span className={dmnWhyExpr} dir="ltr">
          {cell.display}
        </span>
      )}
    </span>
    <ResultMark result={cell.result} labels={labels} />
  </li>
);

const RuleDetailCard = ({
  id,
  index,
  rule,
  evaluation,
  position,
  labels,
}: {
  id: string;
  index: number;
  rule: DecisionRule;
  evaluation: RuleEvaluation;
  position: DetailPosition;
  labels: DecisionTableLabels;
}) => (
  <div
    id={id}
    role="tooltip"
    data-slot="decision-detail"
    data-detail-card=""
    className={dmnPopover}
    style={{ top: position.top, left: position.left }}
  >
    <div className={dmnPopHead}>
      <b className={dmnPopTitle}>{labels.ruleNumber(index + 1)}</b>
      <span className={cn(dmnPopTag, evaluation.matched ? dmnPopTagHit : dmnPopTagMiss)}>
        {evaluation.matched ? labels.ruleMatchesTag : labels.ruleMissesTag}
      </span>
    </div>
    <ul className={dmnWhyList}>
      {evaluation.cells.map((cell) => (
        <WhyRow key={cell.input.id} cell={cell} labels={labels} />
      ))}
    </ul>
    {rule.note && (
      <p className={dmnPopNote} dir="auto">
        {rule.note}
      </p>
    )}
  </div>
);
type RowState = "wait" | "now" | "hit" | "miss" | "skip";

interface CheckSnapshot {
  requestId?: string;
  phase: "idle" | "checking" | "done";
  rows: RowState[];
  revealed: number[];
  active: number | null;
}

interface RunOptions {
  requestId: string;
  evaluations: readonly RuleEvaluation[];
  hitPolicy: DecisionHitPolicy;
  pace: number;
  reduced: boolean;
  apply: (snapshot: CheckSnapshot) => void;
  notify: (requestId: string, ids: string[]) => void;
}

function finalizeRows(
  evaluations: readonly RuleEvaluation[],
  hitPolicy: DecisionHitPolicy,
): { rows: RowState[]; revealed: number[]; ids: string[] } {
  const rows: RowState[] = Array<RowState>(evaluations.length).fill("miss");
  const revealed: number[] = Array<number>(evaluations.length).fill(0);
  const ids: string[] = [];
  let stopped = false;
  evaluations.forEach((evaluation, index) => {
    if (stopped) {
      rows[index] = "skip";
      return;
    }
    if (!evaluation.matched) {
      revealed[index] = Math.max(0, evaluation.firstFail + 1);
      return;
    }
    rows[index] = "hit";
    revealed[index] = evaluation.cells.length;
    ids.push(evaluation.rule.id);
    if (hitPolicy === "F") stopped = true;
  });
  return { rows, revealed, ids };
}

class PacedCheck {
  private readonly rows: RowState[];
  private readonly revealed: number[];
  private readonly cellCount: number;
  private readonly interval: number;
  private timer: number | undefined;
  private cancelled = false;
  private index = 0;
  private tick = 0;

  constructor(private readonly options: RunOptions) {
    const count = options.evaluations.length;
    this.rows = Array<RowState>(count).fill("wait");
    this.revealed = Array<number>(count).fill(0);
    this.cellCount = options.evaluations[0]?.cells.length ?? 0;
    this.interval = Math.max(1, options.pace / (this.cellCount + 1));
  }

  private emit(phase: CheckSnapshot["phase"], active: number | null): void {
    if (!this.cancelled) {
      this.options.apply({
        requestId: this.options.requestId,
        phase,
        rows: [...this.rows],
        revealed: [...this.revealed],
        active,
      });
    }
  }

  private matchedIds(): string[] {
    return this.rows.flatMap((state, row) =>
      state === "hit" ? [this.options.evaluations[row]!.rule.id] : [],
    );
  }

  private finish(): void {
    this.emit("done", null);
    this.options.notify(this.options.requestId, this.matchedIds());
  }

  private finishRule(): void {
    if (this.cancelled) return;
    const evaluation = this.options.evaluations[this.index]!;
    if (!evaluation.matched) {
      this.rows[this.index] = "miss";
    } else {
      this.rows[this.index] = "hit";
      this.revealed[this.index] = this.cellCount;
      if (this.options.hitPolicy === "F") {
        this.rows.fill("skip", this.index + 1);
        this.finish();
        return;
      }
    }
    this.index += 1;
    if (this.index >= this.rows.length) this.finish();
    else this.startRule();
  }

  private readonly step = (): void => {
    if (this.cancelled) return;
    const evaluation = this.options.evaluations[this.index]!;
    const revealCount = evaluation.matched ? this.cellCount : Math.max(0, evaluation.firstFail + 1);
    if (this.tick < this.cellCount) {
      this.tick += 1;
      if (this.tick <= revealCount) {
        this.revealed[this.index] = this.tick;
        this.emit("checking", this.index);
      }
      this.timer = window.setTimeout(this.step, this.interval);
      return;
    }
    this.finishRule();
  };

  private startRule(): void {
    this.rows[this.index] = "now";
    this.revealed[this.index] = 0;
    this.emit("checking", this.index);
    this.tick = 0;
    this.timer = window.setTimeout(this.step, this.interval);
  }

  start(): () => void {
    this.startRule();
    return () => {
      this.cancelled = true;
      if (this.timer !== undefined) window.clearTimeout(this.timer);
    };
  }
}

function runCheck(options: RunOptions): () => void {
  const { requestId, evaluations, hitPolicy, pace, reduced, apply, notify } = options;
  if (evaluations.length === 0) {
    apply({ requestId, phase: "done", rows: [], revealed: [], active: null });
    notify(requestId, []);
    return () => {};
  }
  if (reduced || !Number.isFinite(pace) || pace <= 0) {
    const { rows, revealed, ids } = finalizeRows(evaluations, hitPolicy);
    apply({ requestId, phase: "done", rows, revealed, active: null });
    notify(requestId, ids);
    return () => {};
  }
  return new PacedCheck(options).start();
}
const NOOP_SUBSCRIBE = () => () => {};
const canMatchMedia = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";
const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readReducedMotion = (): boolean =>
  canMatchMedia() && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 订阅 prefers-reduced-motion；服务端与不支持 matchMedia 的环境视为 false。 */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    canMatchMedia() ? subscribeReducedMotion : NOOP_SUBSCRIBE,
    readReducedMotion,
    () => false,
  );
}

function initialSnapshot(requestId: string | undefined, count: number): CheckSnapshot {
  return {
    requestId,
    phase: requestId === undefined ? "idle" : count === 0 ? "done" : "checking",
    rows: Array<RowState>(count).fill("wait"),
    revealed: Array<number>(count).fill(0),
    active: null,
  };
}

function useDecisionCheck({
  request,
  evaluations,
  hitPolicy,
  pace,
  onDecide,
}: {
  request: DecisionRequest | undefined;
  evaluations: readonly RuleEvaluation[];
  hitPolicy: DecisionHitPolicy;
  pace: number;
  onDecide?: (ruleIds: string[]) => void;
}): CheckSnapshot {
  const requestId = request?.id;
  const count = evaluations.length;
  const reduced = useReducedMotion();
  const [snapshot, setSnapshot] = useState<CheckSnapshot>(() => initialSnapshot(requestId, count));
  const onDecideRef = useRef(onDecide);
  const notifiedRef = useRef<string | undefined>(undefined);
  const evaluationsRef = useRef(evaluations);
  useEffect(() => {
    onDecideRef.current = onDecide;
    evaluationsRef.current = evaluations;
  }, [evaluations, onDecide]);
  useEffect(() => {
    if (requestId === undefined) return;
    const notify = (id: string, ids: string[]) => {
      if (notifiedRef.current === id) return;
      notifiedRef.current = id;
      onDecideRef.current?.(ids);
    };
    return runCheck({
      requestId,
      evaluations: evaluationsRef.current.slice(0, count),
      hitPolicy,
      pace,
      reduced,
      apply: setSnapshot,
      notify,
    });
  }, [requestId, count, hitPolicy, pace, reduced]);
  if (snapshot.requestId === requestId && snapshot.rows.length === count) return snapshot;
  return initialSnapshot(requestId, count);
}

/** 仅当横向内容确实溢出时让滚动框可聚焦，兼顾键盘滚动与单焦点规则行。 */
function useHorizontalOverflow(ref: RefObject<HTMLElement | null>): boolean {
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const measure = () => setOverflow(frame.scrollWidth > frame.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    const table = frame.firstElementChild;
    if (table) observer.observe(table);
    return () => observer.disconnect();
  }, [ref]);
  return overflow;
}

interface DetailPosition {
  top: number;
  left: number;
}

/** 把规则明细定位在对应行下方，并限制在组件宽度内。 */
function useDetailPosition(
  rootRef: RefObject<HTMLElement | null>,
  openIndex: number | null,
): DetailPosition {
  const [position, setPosition] = useState<DetailPosition>({ top: 0, left: 12 });
  useLayoutEffect(() => {
    if (openIndex === null) return;
    const update = () => {
      const root = rootRef.current;
      const row = root?.querySelector<HTMLElement>(`[data-row="${openIndex}"]`);
      if (!root || !row) return;
      const rootRect = root.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const maxLeft = Math.max(8, rootRect.width - 340 - 12);
      const left = Math.min(Math.max(12, rowRect.left - rootRect.left + 40), maxLeft);
      setPosition({ top: rowRect.bottom - rootRect.top + 6, left });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [openIndex, rootRef]);
  return position;
}
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 决策表使用 CSS Grid 与容器查询排布，保留 WAI-ARIA table 语义 */
/**
 * DecisionTable 的视图编排：把数据适配、状态视图、检查状态、规则交互、明细浮层与页脚组合起来。
 */

function assignRef(ref: DecisionTableBaseProps["ref"], node: HTMLElement | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function nativeSectionProps<TSource>(props: DecisionTableProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    className: _className,
    ref: _ref,
    "aria-label": _ariaLabel,
    name: _name,
    hitPolicy: _hitPolicy,
    agent: _agent,
    version: _version,
    openRule: _openRule,
    defaultOpenRule: _defaultOpenRule,
    onOpenRuleChange: _onOpenRuleChange,
    onPick: _onPick,
    onDecide: _onDecide,
    pace: _pace,
    formatValue: _formatValue,
    labels: _labels,
    ...rest
  } = props;
  return rest;
}

function useTableModel<TSource>(props: DecisionTableProps<TSource>) {
  const adapted = useAdaptedData(props);
  const labels = useMemo(() => mergeDecisionLabels(props.labels), [props.labels]);
  const model = useMemo(() => normalizeTableData(adapted), [adapted]);
  const status = resolveDataStatus(props.status, adapted === undefined || model.rules.length === 0);
  const policy = resolvePolicy(props.hitPolicy ?? model.hitPolicy);
  const evaluations = useMemo(
    () => evaluateRules(model.inputs, model.rules, model.request, props.formatValue),
    [model.inputs, model.rules, model.request, props.formatValue],
  );
  const gridStyle = useMemo(
    () => buildDecisionGrid(model.inputs, model.outputs),
    [model.inputs, model.outputs],
  );
  return {
    ...model,
    labels,
    status,
    policy,
    evaluations,
    gridStyle,
    label: props.name || labels.title,
    agent: props.agent ?? model.agent,
    version: props.version ?? model.version,
  };
}

function useTableController<TSource>(props: DecisionTableProps<TSource>) {
  const uid = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const model = useTableModel(props);
  const snapshot = useDecisionCheck({
    request: model.status === "success" ? model.request : undefined,
    evaluations: model.evaluations,
    hitPolicy: model.policy,
    pace: props.pace ?? 420,
    onDecide: props.onDecide,
  });
  const interaction = useRuleInteraction({
    rootRef,
    count: model.rules.length,
    openRule: props.openRule,
    defaultOpenRule: props.defaultOpenRule,
    onOpenRuleChange: props.onOpenRuleChange,
  });
  const position = useDetailPosition(rootRef, interaction.activeOpen);
  const bindRoot = useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      assignRef(props.ref, node);
    },
    [props.ref],
  );
  const openEvaluation =
    interaction.activeOpen === null ? null : model.evaluations[interaction.activeOpen];
  return {
    ...model,
    snapshot,
    interaction,
    position,
    liveInput: liveInputIndex(snapshot, model.evaluations),
    bindRoot,
    detailId: `${uid}-detail`,
    openEvaluation,
  };
}

type TableController = ReturnType<typeof useTableController>;

function RuleFrame({ controller }: { controller: TableController }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const overflow = useHorizontalOverflow(frameRef);
  const { evaluations, gridStyle, policy, snapshot, interaction, labels } = controller;
  return (
    <div
      ref={frameRef}
      data-slot="decision-frame"
      className={dmnFrame}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏横向滚动的表格需要可键盘聚焦
      tabIndex={overflow ? 0 : undefined}
    >
      <div
        role="table"
        aria-label={controller.label}
        data-grid-table=""
        className={dmnTable}
        style={gridStyle}
      >
        <TableHead
          inputs={controller.inputs}
          outputs={controller.outputs}
          hitPolicy={policy}
          labels={labels}
        />
        {evaluations.map((evaluation, index) => (
          <RuleRow
            key={evaluation.rule.id || index}
            index={index}
            evaluation={evaluation}
            outputs={controller.outputs}
            state={snapshot.rows[index] ?? "wait"}
            revealed={snapshot.revealed[index] ?? 0}
            tabbable={index === interaction.safeTabStop}
            open={interaction.activeOpen === index}
            detailId={interaction.activeOpen === index ? controller.detailId : undefined}
            labels={labels}
            onActivate={interaction.activate}
            onFocus={interaction.focusRow}
            onKeyDown={interaction.handleKeyDown}
            registerRow={interaction.registerRow}
          />
        ))}
      </div>
    </div>
  );
}

function DecisionBody({
  props,
  controller,
}: {
  props: DecisionTableBaseProps;
  controller: TableController;
}) {
  const { snapshot, labels, request, history, openEvaluation, interaction, detailId, position } =
    controller;
  return (
    <>
      {request && (
        <RequestBar
          request={request}
          inputs={controller.inputs}
          liveInput={controller.liveInput}
          labels={labels}
          formatValue={props.formatValue}
        />
      )}
      <RuleFrame controller={controller} />
      <DecisionFooter
        phase={snapshot.phase}
        active={snapshot.active}
        rows={snapshot.rows}
        total={controller.rules.length}
        evaluations={controller.evaluations}
        outputs={controller.outputs}
        history={history}
        currentRequestId={request?.id}
        labels={labels}
        onPick={props.onPick}
      />
      {openEvaluation && interaction.activeOpen !== null && (
        <RuleDetailCard
          id={detailId}
          index={interaction.activeOpen}
          rule={openEvaluation.rule}
          evaluation={openEvaluation}
          position={position}
          labels={labels}
        />
      )}
    </>
  );
}

function DecisionTableView<TSource = DecisionTableData>(props: DecisionTableProps<TSource>) {
  const controller = useTableController(props);
  const { bindRoot, snapshot, status, labels } = controller;
  return (
    <section
      ref={bindRoot}
      data-slot="decision-table"
      data-status={status}
      data-state={snapshot.phase}
      aria-busy={status === "loading" || undefined}
      aria-label={props["aria-label"] ?? `${controller.label} ${controller.detailId}`}
      className={cn(decisionTableVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{decisionTableStyle}</style>
      <DecisionHeader
        name={props.name}
        version={controller.version}
        ruleCount={controller.rules.length}
        hitPolicy={controller.policy}
        agent={controller.agent}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="m-4"
      >
        <DecisionBody props={props} controller={controller} />
      </DataState>
    </section>
  );
}
export function DecisionTable<TSource = DecisionTableData>(props: DecisionTableProps<TSource>) {
  return <DecisionTableView {...props} />;
}
