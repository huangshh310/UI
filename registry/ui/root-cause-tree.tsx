// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * RootCauseTree：故障树根因定位组件。数据由使用者提供（data，可经 adapter 从自有接口转换），
 * 支持 OR/AND 逻辑门自动推导、宽窄自适应布局、证据面板与加载 / 空 / 错误状态视图。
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
import {
  AlertTriangle,
  Check,
  Circle,
  Copy,
  EyeOff,
  FileText,
  GitFork,
  Loader2,
  Terminal,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

export const rctRoot =
  "@container/rct group/rct mx-auto box-border flex w-full max-w-[44rem] min-w-0 flex-col gap-3 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rctHeader = "flex min-h-8 flex-wrap items-center justify-between gap-2 px-0.5";

export const rctCardBase =
  "m-0 flex w-full min-w-0 cursor-pointer appearance-none flex-col justify-between overflow-hidden rounded-xl border-0 bg-card px-3 py-2.5 text-start font-sans shadow-2xs ring-1 ring-border transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-ring/55 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg group-data-[surface=classic]/rct:bg-muted/45 group-data-[surface=classic]/rct:shadow-none dark:group-data-[surface=classic]/rct:bg-card/85 motion-reduce:transition-none";

export const rctCardRuledOut =
  "bg-muted/45 text-muted-foreground shadow-none group-data-[surface=classic]/rct:bg-muted/65 dark:bg-muted/35";

export const rctCardSelected =
  "ring-2 ring-trail/80 shadow-xs group-data-[surface=classic]/rct:bg-card dark:group-data-[surface=classic]/rct:bg-card";

export const rctFileChip =
  "inline-flex max-w-full min-w-0 items-center gap-1 rounded-[5px] bg-muted/85 px-1.5 py-0.5 text-[11px] leading-4 text-muted-foreground dark:bg-muted";

export const rctGateBase =
  "inline-flex h-5 items-center justify-center rounded-full bg-card px-2 text-[10px] leading-none font-semibold tracking-wider uppercase ring-1 ring-border group-data-[surface=classic]/rct:rounded-[5px]";

export const rctGateLit = "text-trail-strong ring-trail/55 bg-card";

export const rctGateIdle = "text-muted-foreground";

export const rctEvidenceFrame =
  "min-w-0 rounded-xl bg-card p-3.5 shadow-2xs ring-1 ring-border group-data-[surface=classic]/rct:rounded-2xl group-data-[surface=classic]/rct:bg-muted group-data-[surface=classic]/rct:p-1.5 dark:group-data-[surface=classic]/rct:bg-card/85";

export const rctEvidenceInner =
  "flex min-w-0 flex-col gap-2.5 group-data-[surface=classic]/rct:rounded-xl group-data-[surface=classic]/rct:bg-card group-data-[surface=classic]/rct:p-3.5 group-data-[surface=classic]/rct:ring-1 group-data-[surface=classic]/rct:ring-border dark:group-data-[surface=classic]/rct:bg-muted/75";

export const rctCodeBox =
  "m-0 max-h-48 w-full max-w-full min-w-0 overflow-auto rounded-lg bg-muted/65 p-3 font-mono text-[11.5px] leading-5 text-card-foreground ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-background/75";

export const rctFilterBtn =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-muted/70 px-2 font-sans text-[11px] leading-4 font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-full motion-reduce:transition-none";
export type CauseStatus = "open" | "checking" | "ruled-out" | "confirmed";
export type CauseGate = "or" | "and";
export type RootCauseSurface = "clean" | "classic";
export type RootCauseAction = "fix" | "retry";

export interface CauseEvidence {
  kind: string;
  source?: string;
  content: string;
}

export interface CauseNode {
  id: string;
  title: string;
  icon?: ReactNode;
  files?: readonly string[];
  gate?: CauseGate;
  status?: CauseStatus;
  verdict?: string;
  evidence?: CauseEvidence;
  at?: number;
  children?: readonly CauseNode[];
}

export interface FailureRoot extends CauseNode {
  detail?: string;
}

/** 组件数据模型：故障根节点与嵌套假设子树 */
export type RootCauseTreeData = FailureRoot;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RootCauseTreeLabels extends DataStateLabels {
  /** 默认顶栏标题 */
  title: string;
  /** 树容器的无障碍名称 */
  treeAriaLabel: (rootTitle: string) => string;
  /** 排查中状态徽标 */
  checking: string;
  /** 宽屏隐藏已排除按钮文字 */
  hideRuledOut: string;
  /** 窄屏隐藏已排除按钮文字 */
  filter: string;
  /** 宽屏统计摘要 */
  summaryDesktop: (total: number, ruledOut: number) => string;
  /** 窄屏统计摘要 */
  summaryCompact: (total: number, ruledOut: number) => string;
  /** 叶节点已确认根因标签 */
  rootCause: string;
  /** 中间节点已确认标签 */
  confirmed: string;
  /** 已排除状态标签 */
  ruledOut: string;
  /** 待排查状态标签 */
  open: string;
  /** 根节点失败徽标 */
  failure: string;
  /** 根节点已定位根因标签 */
  locatedRootCause: string;
  /** 根节点待定位标签 */
  pendingLocation: string;
  /** 逻辑门读屏提示 */
  gateHint: (gate: CauseGate, count: number) => string;
  /** 复制证据无障碍名称 */
  copyEvidence: string;
  /** 已复制证据无障碍名称 */
  copiedEvidence: string;
  /** 复制按钮文字 */
  copy: string;
  /** 已复制按钮文字 */
  copied: string;
  /** 重试动作按钮文字 */
  retryAction: string;
  /** 修复动作按钮文字 */
  fixAction: string;
  /** 根节点默认结论（已定位根因） */
  verdictResolved: (rootCount: number, ruledCount: number) => string;
  /** 根节点默认结论（待排查） */
  verdictPending: (total: number) => string;
  /** 排查中默认结论 */
  verdictChecking: string;
  /** 待排查默认结论 */
  verdictOpen: string;
  /** 兜底默认结论 */
  verdictDefault: string;
}

export interface RootCauseTreeBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶栏标题，在加载、空、错误态下保持可见 */
  title?: ReactNode;
  /** 视觉表面 */
  surface?: RootCauseSurface;
  /** 受控当前选中的节点 ID */
  selectedId?: string | null;
  /** 非受控初始选中节点 ID */
  defaultSelectedId?: string | null;
  /** 选中节点变化回调 */
  onSelectedIdChange?: (id: string | null) => void;
  /** 受控是否隐藏已排除分支 */
  hideRuledOut?: boolean;
  /** 非受控初始是否隐藏已排除分支 */
  defaultHideRuledOut?: boolean;
  /** 切换隐藏已排除分支回调 */
  onHideRuledOutChange?: (hide: boolean) => void;
  /** 覆盖节点排查耗时格式化 */
  formatTime?: (ms: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<RootCauseTreeLabels>;
  /** 根因节点的修复/重试动作回调；未提供时不渲染动作按钮 */
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}

export type RootCauseTreeProps<TSource = RootCauseTreeData> = RootCauseTreeBaseProps &
  DataSourceProps<RootCauseTreeData, TSource>;
function WideTreeSvg({ layout, reduced }: { layout: WideLayout; reduced: boolean }) {
  const maxDepth = Math.max(1, ...layout.edges.map((e) => e.depth));
  return (
    <svg
      aria-hidden="true"
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {layout.edges.map((edge) => {
        const stroke = edge.lit
          ? "var(--ui-trail)"
          : edge.ruledOut
            ? "var(--ui-input)"
            : "var(--ui-border)";
        if (edge.lit) {
          const delay = (maxDepth - edge.depth) * 0.14;
          return (
            <motion.path
              key={edge.id}
              d={edge.path}
              fill="none"
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduced ? { duration: 0 } : { duration: 0.32, delay, ease: "easeOut" }}
            />
          );
        }
        return (
          <path
            key={edge.id}
            d={edge.path}
            fill="none"
            stroke={stroke}
            strokeWidth={1.35}
            strokeDasharray={edge.ruledOut ? "3 3" : undefined}
            strokeOpacity={edge.ruledOut ? 0.65 : 1}
          />
        );
      })}
    </svg>
  );
}

function GateBadges({ gates }: { gates: readonly GateMarker[] }) {
  return gates.map((gate) => (
    <span
      key={gate.id}
      aria-hidden="true"
      style={{ left: gate.x, top: gate.y }}
      className={cn(
        rctGateBase,
        "pointer-events-none absolute z-[2] -translate-x-1/2 -translate-y-1/2",
        gate.lit ? rctGateLit : rctGateIdle,
      )}
    >
      {gate.gate}
    </span>
  ));
}

interface CanvasProps {
  layout: WideLayout;
  failure: FailureRoot;
  summary: TreeSummary;
  selectedId: string | null;
  focusedId: string;
  reduced: boolean;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function WideTreeCanvas(props: CanvasProps) {
  const { layout, summary, selectedId } = props;
  const resolved = summary.rootCauses.length > 0;
  const investigating = summary.checkingCount > 0;
  return (
    <div data-slot="root-cause-tree-canvas" className="relative" style={{ height: layout.height }}>
      <WideTreeSvg layout={layout} reduced={props.reduced} />
      <GateBadges gates={layout.gates} />
      {layout.nodes.map((box) => (
        <div
          key={box.item.id}
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
          className="absolute z-[3]"
        >
          <CauseCard
            item={box.item}
            failure={props.failure}
            narrow={false}
            selected={selectedId === box.item.id}
            dimmed={selectedId !== null && selectedId !== box.item.id}
            resolved={resolved}
            investigating={investigating}
            tabIndex={props.focusedId === box.item.id ? 0 : -1}
            formatTime={props.formatTime}
            labels={props.labels}
            onSelect={props.onSelect}
            onKeyDown={props.onKeyDown}
          />
        </div>
      ))}
    </div>
  );
}

function NarrowConnector({
  depth,
  lit,
  ruledOut,
}: {
  depth: number;
  lit: boolean;
  ruledOut: boolean;
}) {
  if (depth <= 0) return null;
  return (
    <span
      aria-hidden="true"
      style={{ left: depth * 18 - 12 }}
      className={cn(
        "pointer-events-none absolute -top-2.5 h-[calc(50%+10px)] w-3 rounded-bl-[6px] border-0 border-b-[1.5px] border-l-[1.5px]",
        lit
          ? "border-solid border-trail"
          : ruledOut
            ? "border-dashed border-input/70"
            : "border-solid border-border",
      )}
    />
  );
}

function NarrowTreeList(props: Omit<CanvasProps, "layout" | "reduced">) {
  const { summary, selectedId } = props;
  const resolved = summary.rootCauses.length > 0;
  const investigating = summary.checkingCount > 0;
  return (
    <div data-slot="root-cause-tree-list" className="flex min-w-0 flex-col gap-2">
      {summary.flat.map((item) => (
        <div
          key={item.id}
          className="relative flex min-w-0 items-center"
          style={{ paddingLeft: item.depth * 18 }}
        >
          <NarrowConnector
            depth={item.depth}
            lit={item.lit}
            ruledOut={item.status === "ruled-out"}
          />
          <CauseCard
            item={item}
            failure={props.failure}
            narrow
            selected={selectedId === item.id}
            dimmed={selectedId !== null && selectedId !== item.id}
            resolved={resolved}
            investigating={investigating}
            tabIndex={props.focusedId === item.id ? 0 : -1}
            formatTime={props.formatTime}
            labels={props.labels}
            onSelect={props.onSelect}
            onKeyDown={props.onKeyDown}
          />
        </div>
      ))}
    </div>
  );
}

function siblingTarget(key: string, current: ResolvedCause, summary: TreeSummary) {
  const siblings = current.parentId ? (summary.byId.get(current.parentId)?.children ?? []) : [];
  const idx = siblings.findIndex((s) => s.id === current.id);
  if (idx < 0) return null;
  const next = key === "ArrowLeft" ? siblings[idx - 1] : siblings[idx + 1];
  return next?.id ?? null;
}

function nextTreeFocusId(
  key: string,
  current: ResolvedCause,
  summary: TreeSummary,
  narrow: boolean,
): string | null {
  const flat = summary.flat;
  const idx = flat.findIndex((item) => item.id === current.id);
  const actions: Record<string, () => string | null> = {
    Home: () => flat[0]?.id ?? null,
    End: () => flat[flat.length - 1]?.id ?? null,
    ArrowUp: () => (narrow ? (flat[Math.max(0, idx - 1)]?.id ?? null) : current.parentId),
    ArrowDown: () =>
      narrow
        ? (flat[Math.min(flat.length - 1, idx + 1)]?.id ?? null)
        : (current.children[0]?.id ?? null),
    ArrowLeft: () => (narrow ? current.parentId : siblingTarget(key, current, summary)),
    ArrowRight: () =>
      narrow ? (current.children[0]?.id ?? null) : siblingTarget(key, current, summary),
  };
  return Object.hasOwn(actions, key) ? actions[key]!() : null;
}
function statusMetaText(
  item: ResolvedCause,
  formatTime: (ms: number) => string,
  labels: RootCauseTreeLabels,
) {
  const suffix = item.node.at !== undefined ? ` · ${formatTime(item.node.at)}` : "";
  if (item.isRoot) return item.lit ? labels.locatedRootCause : labels.checking;
  if (item.status === "confirmed") {
    return `${item.isLeaf ? labels.rootCause : labels.confirmed}${suffix}`;
  }
  if (item.status === "ruled-out") return `${labels.ruledOut}${suffix}`;
  if (item.status === "checking") return labels.checking;
  return labels.open;
}

function defaultVerdict(item: ResolvedCause, summary: TreeSummary, labels: RootCauseTreeLabels) {
  if (item.node.verdict) return item.node.verdict;
  if (item.isRoot) {
    return summary.rootCauses.length > 0
      ? labels.verdictResolved(summary.rootCauses.length, summary.ruledOutCount)
      : labels.verdictPending(summary.totalHypotheses);
  }
  if (item.status === "checking") return labels.verdictChecking;
  if (item.status === "open") return labels.verdictOpen;
  return labels.verdictDefault;
}

function renderEvidenceLines(evidence: CauseEvidence) {
  const isDiff = evidence.kind.toLowerCase() === "diff";
  const lines = evidence.content.split("\n");
  return lines.map((line, idx) => {
    const added = isDiff && line.startsWith("+");
    const removed = isDiff && line.startsWith("-");
    return (
      <span
        key={idx}
        className={cn(
          "block whitespace-pre",
          added && "rounded-[3px] bg-success/10 px-1 text-success",
          removed && "rounded-[3px] bg-destructive/10 px-1 text-destructive",
        )}
      >
        {line}
      </span>
    );
  });
}

function EvidenceBlock({
  evidence,
  labels,
}: {
  evidence: CauseEvidence;
  labels: RootCauseTreeLabels;
}) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(evidence.content).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 items-center justify-between gap-2 text-[11px] leading-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-semibold tracking-wider text-muted-foreground uppercase">
            {evidence.kind}
          </span>
          {evidence.source && (
            <span className="truncate font-mono text-muted-foreground">{evidence.source}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m-0 inline-flex h-5 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-transparent px-1.5 font-sans text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <span className="sr-only">{copied ? labels.copiedEvidence : labels.copyEvidence}</span>
          {copied ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
          <span aria-hidden="true">{copied ? labels.copied : labels.copy}</span>
        </button>
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动代码块容器需支持键盘聚焦滚动 */}
      <pre tabIndex={0} className={rctCodeBox}>
        <code>{renderEvidenceLines(evidence)}</code>
      </pre>
    </div>
  );
}

function EvidenceActions({
  cause,
  labels,
  onAction,
}: {
  cause: CauseNode;
  labels: RootCauseTreeLabels;
  onAction: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
      <button
        type="button"
        onClick={() => onAction(cause, "retry")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        {labels.retryAction}
      </button>
      <button
        type="button"
        onClick={() => onAction(cause, "fix")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-foreground px-3 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        {labels.fixAction}
      </button>
    </div>
  );
}

function EvidenceHeader({
  item,
  formatTime,
  labels,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
        >
          {item.node.icon ?? <Terminal size={13} />}
        </span>
        <span className="truncate text-[0.8125rem] leading-5 font-semibold text-card-foreground">
          {item.node.title}
        </span>
      </div>
      <span className="shrink-0 text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {statusMetaText(item, formatTime, labels)}
      </span>
    </div>
  );
}

function EvidenceFiles({ files }: { files?: readonly string[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {files.map((file) => (
        <span key={file} className={rctFileChip}>
          <FileText size={10} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 truncate font-mono">{file}</span>
        </span>
      ))}
    </div>
  );
}

function EvidencePanel(props: {
  item: ResolvedCause;
  summary: TreeSummary;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  reduced: boolean;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  const { item, summary, labels, onAction } = props;
  const isRootCause = !item.isRoot && item.isLeaf && item.status === "confirmed";
  return (
    <motion.div
      data-slot="root-cause-tree-evidence"
      aria-live="polite"
      layout={!props.reduced}
      transition={props.reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      className={rctEvidenceFrame}
    >
      <div className={rctEvidenceInner}>
        <EvidenceHeader item={item} formatTime={props.formatTime} labels={labels} />
        <p className="m-0 text-xs leading-5 text-card-foreground">
          {defaultVerdict(item, summary, labels)}
        </p>
        <EvidenceFiles files={item.node.files} />
        {item.node.evidence && <EvidenceBlock evidence={item.node.evidence} labels={labels} />}
        {isRootCause && onAction && (
          <EvidenceActions cause={item.node} labels={labels} onAction={onAction} />
        )}
      </div>
    </motion.div>
  );
}
function HeaderControls(props: {
  summary: TreeSummary | null;
  hideRuledOut: boolean;
  labels: RootCauseTreeLabels;
  onToggleHide: () => void;
}) {
  const { summary, labels } = props;
  if (!summary) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {summary.checkingCount > 0 && (
        <span className="inline-flex h-5 items-center gap-1 rounded-full bg-trail/12 px-2 text-[11px] font-medium text-trail-strong">
          <Loader2
            size={10}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
          {labels.checking}
        </span>
      )}
      {summary.ruledOutCount > 0 && (
        <button
          type="button"
          aria-pressed={props.hideRuledOut}
          onClick={props.onToggleHide}
          className={cn(
            rctFilterBtn,
            props.hideRuledOut && "bg-trail/14 text-trail-strong ring-1 ring-trail/35",
          )}
        >
          <EyeOff size={11} aria-hidden="true" />
          <span className="hidden @min-[30rem]/rct:inline">{labels.hideRuledOut}</span>
          <span className="@min-[30rem]/rct:hidden">{labels.filter}</span>
        </button>
      )}
      <span className="text-xs text-muted-foreground">
        <span className="hidden @min-[30rem]/rct:inline">
          {labels.summaryDesktop(summary.totalHypotheses, summary.ruledOutCount)}
        </span>
        <span className="@min-[30rem]/rct:hidden">
          {labels.summaryCompact(summary.totalHypotheses, summary.ruledOutCount)}
        </span>
      </span>
    </div>
  );
}

function TreeHeader(props: {
  title: ReactNode;
  summary: TreeSummary | null;
  hideRuledOut: boolean;
  labels: RootCauseTreeLabels;
  onToggleHide: () => void;
}) {
  return (
    <div data-slot="root-cause-tree-header" className={rctHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <GitFork size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {props.title}
        </span>
      </div>
      <HeaderControls
        summary={props.summary}
        hideRuledOut={props.hideRuledOut}
        labels={props.labels}
        onToggleHide={props.onToggleHide}
      />
    </div>
  );
}

function stripRootCauseProps<TSource>(raw: Omit<RootCauseTreeProps<TSource>, "ref">) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    surface: _s,
    selectedId: _sid,
    defaultSelectedId: _dsid,
    onSelectedIdChange: _osid,
    hideRuledOut: _hro,
    defaultHideRuledOut: _dhro,
    onHideRuledOutChange: _ohro,
    formatTime: _ft,
    labels: _labels,
    onAction: _oa,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}
export const DEFAULT_ROOT_CAUSE_LABELS: RootCauseTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "根因定位",
  treeAriaLabel: (rootTitle) => `故障分析：${rootTitle}`,
  checking: "排查中",
  hideRuledOut: "隐藏已排除",
  filter: "筛选",
  summaryDesktop: (total, ruledOut) => `${total} 项假设 · 已排除 ${ruledOut} 项`,
  summaryCompact: (total, ruledOut) => `${ruledOut}/${total} 已排除`,
  rootCause: "根因",
  confirmed: "已确认",
  ruledOut: "已排除",
  open: "待排查",
  failure: "失败",
  locatedRootCause: "已定位根因",
  pendingLocation: "待定位",
  gateHint: (gate, count) => `，${gate === "and" ? "需同时满足" : "满足任意一项"}下方 ${count} 项`,
  copyEvidence: "复制证据内容",
  copiedEvidence: "已复制证据内容",
  copy: "复制",
  copied: "已复制",
  retryAction: "从此重试",
  fixAction: "立即修复",
  verdictResolved: (rootCount, ruledCount) =>
    `已定位 ${rootCount} 项根因，共排除 ${ruledCount} 项干扰假设。`,
  verdictPending: (total) => `共 ${total} 项假设待排查。`,
  verdictChecking: "正在验证该假设并采集诊断日志…",
  verdictOpen: "尚未执行该分支排查。",
  verdictDefault: "已记录排查结果。",
};

interface ResolvedCause {
  node: CauseNode;
  id: string;
  parentId: string | null;
  depth: number;
  isRoot: boolean;
  isLeaf: boolean;
  gate: CauseGate;
  status: CauseStatus;
  lit: boolean;
  children: ResolvedCause[];
}

interface WideNodeBox {
  item: ResolvedCause;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface WideEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
  lit: boolean;
  ruledOut: boolean;
  depth: number;
}

interface GateMarker {
  id: string;
  gate: CauseGate;
  x: number;
  y: number;
  lit: boolean;
}

interface WideLayout {
  width: number;
  height: number;
  nodes: WideNodeBox[];
  edges: WideEdge[];
  gates: GateMarker[];
}

interface TreeSummary {
  root: ResolvedCause;
  byId: Map<string, ResolvedCause>;
  flat: ResolvedCause[];
  totalHypotheses: number;
  ruledOutCount: number;
  checkingCount: number;
  rootCauses: ResolvedCause[];
  defaultSelectedId: string;
}

const CARD_HEIGHT = 86;
const ROOT_WIDTH = 216;
const LEVEL_GAP = 42;
const COL_GAP = 14;

function isGateSatisfied(gate: CauseGate, children: ResolvedCause[]) {
  return gate === "and"
    ? children.every((c) => c.status === "confirmed")
    : children.some((c) => c.status === "confirmed");
}

function deriveStatus(node: CauseNode, children: ResolvedCause[]): CauseStatus {
  const base = node.status ?? "open";
  if (children.length === 0 || base === "ruled-out") return base;
  if (base === "confirmed" || isGateSatisfied(node.gate ?? "or", children)) return "confirmed";
  if (children.every((c) => c.status === "ruled-out")) return "ruled-out";
  if (base === "checking" || children.some((c) => c.status === "checking")) return "checking";
  return base;
}

function buildResolved(
  node: CauseNode,
  parentId: string | null,
  depth: number,
  hideRuledOut: boolean,
): ResolvedCause {
  const rawChildren = node.children ?? [];
  const visibleRaw = hideRuledOut
    ? rawChildren.filter((child) => child.status !== "ruled-out")
    : rawChildren;
  const children = visibleRaw.map((child) =>
    buildResolved(child, node.id, depth + 1, hideRuledOut),
  );
  const allResolved = rawChildren.map((child) => buildResolved(child, node.id, depth + 1, false));
  const status = deriveStatus(node, allResolved);
  return {
    node,
    id: node.id,
    parentId,
    depth,
    isRoot: parentId === null,
    isLeaf: rawChildren.length === 0,
    gate: node.gate ?? "or",
    status,
    lit: status === "confirmed",
    children,
  };
}

function collectStats(
  node: ResolvedCause,
  out: ResolvedCause[],
  allStats: { total: number; ruled: number; checking: number },
) {
  out.push(node);
  if (!node.isRoot) {
    allStats.total += 1;
    if (node.status === "ruled-out") allStats.ruled += 1;
    if (node.status === "checking") allStats.checking += 1;
  }
  for (const child of node.children) collectStats(child, out, allStats);
}

function buildTreeSummary(failure: FailureRoot, hideRuledOut: boolean): TreeSummary {
  const fullRoot = buildResolved(failure, null, 0, false);
  const fullFlat: ResolvedCause[] = [];
  const counts = { total: 0, ruled: 0, checking: 0 };
  collectStats(fullRoot, fullFlat, counts);

  const root = hideRuledOut ? buildResolved(failure, null, 0, true) : fullRoot;
  const flat: ResolvedCause[] = [];
  collectStats(root, flat, { total: 0, ruled: 0, checking: 0 });

  const byId = new Map(flat.map((item) => [item.id, item]));
  const rootCauses = fullFlat.filter(
    (item) => !item.isRoot && item.isLeaf && item.status === "confirmed",
  );
  const activeChecking = fullFlat.find((item) => !item.isRoot && item.status === "checking");
  const defaultSelectedId = rootCauses[0]?.id ?? activeChecking?.id ?? root.id;
  return {
    root,
    byId,
    flat,
    totalHypotheses: counts.total,
    ruledOutCount: counts.ruled,
    checkingCount: counts.checking,
    rootCauses,
    defaultSelectedId,
  };
}

function leafWeight(node: ResolvedCause): number {
  if (node.children.length === 0) return 1;
  return node.children.reduce((acc, child) => acc + leafWeight(child), 0);
}

function placeSubtree(
  node: ResolvedCause,
  left: number,
  spanWidth: number,
  colUnit: number,
  boxes: WideNodeBox[],
) {
  const y = node.depth * (CARD_HEIGHT + LEVEL_GAP);
  const w = node.isRoot
    ? Math.min(spanWidth, ROOT_WIDTH)
    : Math.max(126, Math.min(colUnit, spanWidth));
  const x = left + (spanWidth - w) / 2;
  boxes.push({ item: node, x, y, w, h: CARD_HEIGHT });
  if (node.children.length === 0) return;

  const totalWeight = leafWeight(node);
  const usable = spanWidth - COL_GAP * (node.children.length - 1);
  let cursor = left;
  for (const child of node.children) {
    const childSpan = (usable * leafWeight(child)) / totalWeight;
    placeSubtree(child, cursor, childSpan, colUnit, boxes);
    cursor += childSpan + COL_GAP;
  }
}

function buildElbowPath(x1: number, y1: number, x2: number, y2: number, midY: number) {
  const dx = x2 - x1;
  if (Math.abs(dx) < 2) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const r = Math.min(8, Math.abs(dx) / 2, Math.abs(midY - y1), Math.abs(y2 - midY));
  const sign = dx > 0 ? 1 : -1;
  return [
    `M ${x1} ${y1}`,
    `L ${x1} ${midY - r}`,
    `Q ${x1} ${midY} ${x1 + sign * r} ${midY}`,
    `L ${x2 - sign * r} ${midY}`,
    `Q ${x2} ${midY} ${x2} ${midY + r}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

function computeWideLayout(root: ResolvedCause, width: number): WideLayout {
  const safeW = Math.max(520, width);
  const totalLeaves = Math.max(1, leafWeight(root));
  const colUnit = Math.min(204, (safeW - COL_GAP * (totalLeaves - 1)) / totalLeaves);
  const nodes: WideNodeBox[] = [];
  placeSubtree(root, 0, safeW, colUnit, nodes);

  const boxById = new Map(nodes.map((b) => [b.item.id, b]));
  const edges: WideEdge[] = [];
  const gates: GateMarker[] = [];
  for (const box of nodes) {
    if (box.item.children.length === 0) continue;
    const x1 = box.x + box.w / 2;
    const y1 = box.y + box.h;
    const midY = y1 + LEVEL_GAP * 0.56;
    gates.push({ id: box.item.id, gate: box.item.gate, x: x1, y: y1 + 14, lit: box.item.lit });
    for (const child of box.item.children) {
      const cBox = boxById.get(child.id);
      if (!cBox) continue;
      const x2 = cBox.x + cBox.w / 2;
      const y2 = cBox.y;
      const lit = box.item.lit && child.lit;
      edges.push({
        id: `${box.item.id}->${child.id}`,
        fromId: box.item.id,
        toId: child.id,
        path: lit ? buildElbowPath(x2, y2, x1, y1, midY) : buildElbowPath(x1, y1, x2, y2, midY),
        lit,
        ruledOut: child.status === "ruled-out",
        depth: child.depth,
      });
    }
  }
  const maxY = nodes.reduce((m, n) => Math.max(m, n.y + n.h), CARD_HEIGHT);
  return { width: safeW, height: maxY + 4, nodes, edges, gates };
}

function formatDefaultTime(ms: number): string {
  const secs = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function basenameFile(path: string): string {
  const parts = path.split("/");
  return parts[parts.length - 1] || path;
}
function ConfirmedStatus({
  isLeaf,
  timeText,
  labels,
}: {
  isLeaf: boolean;
  timeText: string;
  labels: RootCauseTreeLabels;
}) {
  if (isLeaf) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-destructive">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
        <span className="rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:p-0">
          {labels.rootCause}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
      {labels.confirmed}
      {timeText}
    </span>
  );
}

function StatusLabel({
  item,
  formatTime,
  labels,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
}) {
  const timeText = item.node.at !== undefined ? ` · ${formatTime(item.node.at)}` : "";
  if (item.status === "checking") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-trail-strong">
        <Loader2
          size={11}
          aria-hidden="true"
          className="shrink-0 animate-spin motion-reduce:animate-none"
        />
        {labels.checking}
      </span>
    );
  }
  if (item.status === "ruled-out") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
        <X size={11} aria-hidden="true" className="shrink-0" />
        {labels.ruledOut}
        {timeText}
      </span>
    );
  }
  if (item.status === "confirmed") {
    return <ConfirmedStatus isLeaf={item.isLeaf} timeText={timeText} labels={labels} />;
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <Circle size={10} aria-hidden="true" className="shrink-0" />
      {labels.open}
    </span>
  );
}

function RootFooter({
  failure,
  resolved,
  investigating,
  labels,
}: {
  failure: FailureRoot;
  resolved: boolean;
  investigating: boolean;
  labels: RootCauseTreeLabels;
}) {
  return (
    <div className="flex w-full min-w-0 items-center justify-between gap-2 text-[11px]">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-destructive group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          <AlertTriangle size={10} aria-hidden="true" className="shrink-0" />
          {labels.failure}
        </span>
        {failure.detail && <span className="truncate text-muted-foreground">{failure.detail}</span>}
      </div>
      {resolved ? (
        <span className="shrink-0 rounded-[5px] bg-trail/12 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-trail-strong group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          {labels.locatedRootCause}
        </span>
      ) : (
        <span className="shrink-0 text-muted-foreground">
          {investigating ? labels.checking : labels.pendingLocation}
        </span>
      )}
    </div>
  );
}

function FileBadge({ files }: { files?: readonly string[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span className={rctFileChip}>
        <FileText size={10} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{basenameFile(files[0]!)}</span>
      </span>
      {files.length > 1 && (
        <span className="shrink-0 text-[11px] text-muted-foreground">+{files.length - 1}</span>
      )}
    </div>
  );
}

function CardTitleRow({
  item,
  narrow,
  isRuledOut,
  checking,
}: {
  item: ResolvedCause;
  narrow: boolean;
  isRuledOut: boolean;
  checking: boolean;
}) {
  return (
    <div className="flex w-full items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] text-muted-foreground",
          isRuledOut && "opacity-60 grayscale",
        )}
      >
        {item.node.icon ?? <Terminal size={13} />}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-[0.8125rem] leading-4 font-semibold",
          isRuledOut ? "text-muted-foreground" : "text-card-foreground",
          checking && "animate-pulse motion-reduce:animate-none",
        )}
      >
        {item.node.title}
      </span>
      {narrow && item.children.length > 0 && (
        <span
          className={cn(
            rctGateBase,
            "h-4 px-1.5 text-[9.5px]",
            item.lit ? rctGateLit : rctGateIdle,
          )}
        >
          {item.gate}
        </span>
      )}
    </div>
  );
}

interface CauseCardProps {
  item: ResolvedCause;
  failure: FailureRoot;
  narrow: boolean;
  selected: boolean;
  dimmed: boolean;
  resolved: boolean;
  investigating: boolean;
  tabIndex: number;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function CardBody(props: CauseCardProps) {
  const { item, narrow, labels } = props;
  if (narrow && !item.isRoot) {
    return (
      <div className="flex w-full min-w-0 items-center justify-between gap-2">
        <FileBadge files={item.node.files} />
        <span className="shrink-0">
          <StatusLabel item={item} formatTime={props.formatTime} labels={labels} />
        </span>
      </div>
    );
  }
  return (
    <>
      <FileBadge files={item.node.files} />
      {item.isRoot ? (
        <RootFooter
          failure={props.failure}
          resolved={props.resolved}
          investigating={props.investigating}
          labels={labels}
        />
      ) : (
        <StatusLabel item={item} formatTime={props.formatTime} labels={labels} />
      )}
    </>
  );
}

function CauseCard(props: CauseCardProps) {
  const { item, narrow, labels } = props;
  const isRuledOut = !item.isRoot && item.status === "ruled-out";
  const checking = !item.isRoot && item.status === "checking";
  const heightCls = !narrow ? "h-[86px]" : item.isRoot ? "h-[84px]" : "h-[64px] py-2";
  const gateHint = item.children.length > 0 ? labels.gateHint(item.gate, item.children.length) : "";
  return (
    <button
      type="button"
      role="treeitem"
      data-slot="root-cause-tree-node"
      data-cause-id={item.id}
      aria-selected={props.selected}
      tabIndex={props.tabIndex}
      onClick={() => props.onSelect(item.id)}
      onKeyDown={(e) => props.onKeyDown(e, item.id)}
      className={cn(
        rctCardBase,
        heightCls,
        isRuledOut && rctCardRuledOut,
        props.selected && rctCardSelected,
        props.dimmed && "opacity-55",
      )}
    >
      <CardTitleRow item={item} narrow={narrow} isRuledOut={isRuledOut} checking={checking} />
      <CardBody {...props} />
      {gateHint && <span className="sr-only">{gateHint}</span>}
    </button>
  );
}
function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(680);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setWidth(el.clientWidth || 680);
    const ro = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(Math.round(next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

function useTreeInteraction(
  summary: TreeSummary,
  narrow: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
  controlledId: string | null | undefined,
  defaultSelectedId: string | null | undefined,
  onSelectedIdChange: ((id: string | null) => void) | undefined,
) {
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelectedId ?? null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const selectedId = controlledId !== undefined ? controlledId : innerSelected;

  const commitSelected = useCallback(
    (next: string | null) => {
      if (controlledId === undefined) setInnerSelected(next);
      onSelectedIdChange?.(next);
    },
    [controlledId, onSelectedIdChange],
  );

  const handleSelect = useCallback(
    (id: string) => {
      setFocusedId(id);
      commitSelected(selectedId === id ? null : id);
    },
    [selectedId, commitSelected],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (e.key === "Escape") return commitSelected(null);
      const current = summary.byId.get(id);
      if (!current) return;
      const targetId = nextTreeFocusId(e.key, current, summary, narrow);
      if (!targetId) return;
      e.preventDefault();
      setFocusedId(targetId);
      containerRef.current
        ?.querySelector<HTMLButtonElement>(`[data-cause-id="${targetId}"]`)
        ?.focus();
    },
    [summary, narrow, containerRef, commitSelected],
  );

  const activeFocusId =
    focusedId && summary.byId.has(focusedId) ? focusedId : summary.defaultSelectedId;
  const activeItem =
    (selectedId ? summary.byId.get(selectedId) : undefined) ??
    summary.byId.get(summary.defaultSelectedId) ??
    summary.root;
  return { selectedId, activeFocusId, activeItem, handleSelect, handleKeyDown };
}

interface TreeBodyProps {
  failure: FailureRoot;
  summary: TreeSummary;
  width: number;
  narrow: boolean;
  reduced: boolean;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  containerRef: React.RefObject<HTMLDivElement | null>;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedIdChange?: (id: string | null) => void;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}

function TreeBody(props: TreeBodyProps) {
  const layout = useMemo(
    () => computeWideLayout(props.summary.root, props.width),
    [props.summary.root, props.width],
  );
  const ui = useTreeInteraction(
    props.summary,
    props.narrow,
    props.containerRef,
    props.selectedId,
    props.defaultSelectedId,
    props.onSelectedIdChange,
  );
  const shared = {
    failure: props.failure,
    summary: props.summary,
    selectedId: ui.selectedId,
    focusedId: ui.activeFocusId,
    formatTime: props.formatTime,
    labels: props.labels,
    onSelect: ui.handleSelect,
    onKeyDown: ui.handleKeyDown,
  };

  return (
    <>
      <div
        data-slot="root-cause-tree-viewport"
        role="tree"
        aria-label={props.labels.treeAriaLabel(props.failure.title)}
        className="min-w-0"
      >
        {props.narrow ? (
          <NarrowTreeList {...shared} />
        ) : (
          <WideTreeCanvas {...shared} layout={layout} reduced={props.reduced} />
        )}
      </div>
      <EvidencePanel
        item={ui.activeItem}
        summary={props.summary}
        formatTime={props.formatTime}
        labels={props.labels}
        reduced={props.reduced}
        onAction={props.onAction}
      />
    </>
  );
}

function TreeDataRegion<TSource>({
  raw,
  status,
  settled,
  summary,
  width,
  reduced,
  labels,
  containerRef,
}: {
  raw: Omit<RootCauseTreeProps<TSource>, "ref">;
  status: ReturnType<typeof resolveDataStatus>;
  settled?: FailureRoot;
  summary: TreeSummary | null;
  width: number;
  reduced: boolean;
  labels: RootCauseTreeLabels;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <DataState
      status={status}
      error={raw.error}
      onRetry={raw.onRetry}
      loadingState={raw.loadingState}
      emptyState={raw.emptyState}
      errorState={raw.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {settled && summary && (
        <TreeBody
          failure={settled}
          summary={summary}
          width={width}
          narrow={width < 520}
          reduced={reduced}
          formatTime={raw.formatTime ?? formatDefaultTime}
          labels={labels}
          containerRef={containerRef}
          selectedId={raw.selectedId}
          defaultSelectedId={raw.defaultSelectedId}
          onSelectedIdChange={raw.onSelectedIdChange}
          onAction={raw.onAction}
        />
      )}
    </DataState>
  );
}

function useHideRuledOut(
  controlled?: boolean,
  defaultVal = false,
  onChange?: (hide: boolean) => void,
) {
  const [inner, setInner] = useState(defaultVal);
  const value = controlled ?? inner;
  const toggle = () => {
    if (controlled === undefined) setInner(!value);
    onChange?.(!value);
  };
  return { hideRuledOut: value, toggleHide: toggle };
}

export function RootCauseTree<TSource = RootCauseTreeData>({
  ref: externalRef,
  ...raw
}: RootCauseTreeProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, data === undefined);
  const reduced = Boolean(useReducedMotion());
  const { ref, width } = useContainerWidth();
  useImperativeHandle(externalRef, () => ref.current as HTMLDivElement);
  const { hideRuledOut, toggleHide } = useHideRuledOut(
    raw.hideRuledOut,
    raw.defaultHideRuledOut,
    raw.onHideRuledOutChange,
  );
  const labels = useMemo(() => ({ ...DEFAULT_ROOT_CAUSE_LABELS, ...raw.labels }), [raw.labels]);
  const settled = status === "success" ? data : undefined;
  const summary = useMemo(
    () => (settled ? buildTreeSummary(settled, hideRuledOut) : null),
    [settled, hideRuledOut],
  );

  return (
    <div
      {...stripRootCauseProps(raw)}
      ref={ref}
      aria-busy={status === "loading" || undefined}
      data-slot="root-cause-tree"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(rctRoot, raw.className)}
    >
      <TreeHeader
        title={raw.title ?? labels.title}
        summary={summary}
        hideRuledOut={hideRuledOut}
        labels={labels}
        onToggleHide={toggleHide}
      />
      <TreeDataRegion
        raw={raw}
        status={status}
        settled={settled}
        summary={summary}
        width={width}
        reduced={reduced}
        labels={labels}
        containerRef={ref}
      />
    </div>
  );
}
