// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const rctRoot =
  "@container/rct group/rct mx-auto box-border flex w-full max-w-[44rem] min-w-0 flex-col gap-3 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rctHeader = "flex min-h-8 flex-wrap items-center justify-between gap-2 px-0.5";

export const rctCardBase =
  "m-0 flex w-full cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card px-3 py-2.5 text-start font-sans shadow-2xs ring-1 ring-border transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-ring/55 focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg group-data-[surface=classic]/rct:bg-muted/45 group-data-[surface=classic]/rct:shadow-none dark:group-data-[surface=classic]/rct:bg-card/85 motion-reduce:transition-none";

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
  "rounded-xl bg-card p-3.5 shadow-2xs ring-1 ring-border group-data-[surface=classic]/rct:rounded-2xl group-data-[surface=classic]/rct:bg-muted group-data-[surface=classic]/rct:p-1.5 dark:group-data-[surface=classic]/rct:bg-card/85";

export const rctEvidenceInner =
  "flex flex-col gap-2.5 group-data-[surface=classic]/rct:rounded-xl group-data-[surface=classic]/rct:bg-card group-data-[surface=classic]/rct:p-3.5 group-data-[surface=classic]/rct:ring-1 group-data-[surface=classic]/rct:ring-border dark:group-data-[surface=classic]/rct:bg-muted/75";

export const rctCodeBox =
  "m-0 max-h-48 overflow-auto rounded-lg bg-muted/65 p-3 font-mono text-[11.5px] leading-5 text-card-foreground ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring dark:bg-background/75";

export const rctFilterBtn =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-muted/70 px-2 font-sans text-[11px] leading-4 font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-full motion-reduce:transition-none";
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

export interface RootCauseTreeProps extends Omit<ComponentProps<"div">, "children"> {
  failure: FailureRoot;
  title?: string;
  surface?: RootCauseSurface;
  formatTime?: (ms: number) => string;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}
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
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function WideTreeCanvas(props: CanvasProps) {
  const { layout, summary, selectedId } = props;
  const resolved = summary.rootCauses.length > 0;
  const investigating = summary.checkingCount > 0;
  return (
    <div className="relative" style={{ height: layout.height }}>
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
    <div className="flex flex-col gap-2">
      {summary.flat.map((item) => (
        <div
          key={item.id}
          className="relative flex items-center"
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
function statusMetaText(item: ResolvedCause, formatTime: (ms: number) => string) {
  const suffix = item.node.at !== undefined ? ` · ${formatTime(item.node.at)}` : "";
  if (item.isRoot) return item.lit ? "已定位根因" : "排查中";
  if (item.status === "confirmed") return `${item.isLeaf ? "根因" : "已确认"}${suffix}`;
  if (item.status === "ruled-out") return `已排除${suffix}`;
  if (item.status === "checking") return "排查中";
  return "待排查";
}

function defaultVerdict(item: ResolvedCause, summary: TreeSummary) {
  if (item.node.verdict) return item.node.verdict;
  if (item.isRoot) {
    return summary.rootCauses.length > 0
      ? `已定位 ${summary.rootCauses.length} 项根因，共排除 ${summary.ruledOutCount} 项干扰假设。`
      : `共 ${summary.totalHypotheses} 项假设待排查。`;
  }
  if (item.status === "checking") return "正在验证该假设并采集诊断日志…";
  if (item.status === "open") return "尚未执行该分支排查。";
  return "已记录排查结果。";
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

function EvidenceBlock({ evidence }: { evidence: CauseEvidence }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(evidence.content).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] leading-4">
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
          aria-label={copied ? "已复制证据内容" : "复制证据内容"}
          onClick={handleCopy}
          className="m-0 inline-flex h-5 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-transparent px-1.5 font-sans text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {copied ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
          <span>{copied ? "已复制" : "复制"}</span>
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
  onAction,
}: {
  cause: CauseNode;
  onAction: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
      <button
        type="button"
        onClick={() => onAction(cause, "retry")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        从此重试
      </button>
      <button
        type="button"
        onClick={() => onAction(cause, "fix")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-foreground px-3 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        立即修复
      </button>
    </div>
  );
}

function EvidenceHeader({
  item,
  formatTime,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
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
        {statusMetaText(item, formatTime)}
      </span>
    </div>
  );
}

function EvidenceFiles({ files }: { files?: readonly string[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {files.map((file) => (
        <span key={file} className={rctFileChip}>
          <FileText size={10} aria-hidden="true" className="shrink-0" />
          <span className="font-mono">{file}</span>
        </span>
      ))}
    </div>
  );
}

function EvidencePanel(props: {
  item: ResolvedCause;
  summary: TreeSummary;
  formatTime: (ms: number) => string;
  reduced: boolean;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  const { item, summary, onAction } = props;
  const isRootCause = !item.isRoot && item.isLeaf && item.status === "confirmed";
  return (
    <motion.div
      aria-live="polite"
      layout={!props.reduced}
      transition={props.reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      className={rctEvidenceFrame}
    >
      <div className={rctEvidenceInner}>
        <EvidenceHeader item={item} formatTime={props.formatTime} />
        <p className="m-0 text-xs leading-5 text-card-foreground">
          {defaultVerdict(item, summary)}
        </p>
        <EvidenceFiles files={item.node.files} />
        {item.node.evidence && <EvidenceBlock evidence={item.node.evidence} />}
        {isRootCause && onAction && <EvidenceActions cause={item.node} onAction={onAction} />}
      </div>
    </motion.div>
  );
}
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
function ConfirmedStatus({ isLeaf, timeText }: { isLeaf: boolean; timeText: string }) {
  if (isLeaf) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-destructive">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
        <span className="rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:p-0">
          根因
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
      已确认{timeText}
    </span>
  );
}

function StatusLabel({
  item,
  formatTime,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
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
        排查中
      </span>
    );
  }
  if (item.status === "ruled-out") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
        <X size={11} aria-hidden="true" className="shrink-0" />
        已排除{timeText}
      </span>
    );
  }
  if (item.status === "confirmed")
    return <ConfirmedStatus isLeaf={item.isLeaf} timeText={timeText} />;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <Circle size={10} aria-hidden="true" className="shrink-0" />
      待排查
    </span>
  );
}

function RootFooter({
  failure,
  resolved,
  investigating,
}: {
  failure: FailureRoot;
  resolved: boolean;
  investigating: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-destructive group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          <AlertTriangle size={10} aria-hidden="true" className="shrink-0" />
          失败
        </span>
        {failure.detail && <span className="truncate text-muted-foreground">{failure.detail}</span>}
      </div>
      {resolved ? (
        <span className="shrink-0 rounded-[5px] bg-trail/12 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-trail-strong group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          已定位根因
        </span>
      ) : (
        <span className="shrink-0 text-muted-foreground">
          {investigating ? "排查中" : "待定位"}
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

function gateSrText(item: ResolvedCause) {
  if (item.children.length === 0) return "";
  return `，${item.gate === "and" ? "需同时满足" : "满足任意一项"}下方 ${item.children.length} 项`;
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
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function CardBody(props: CauseCardProps) {
  const { item, narrow } = props;
  if (narrow && !item.isRoot) {
    return (
      <div className="flex w-full items-center justify-between gap-2">
        <FileBadge files={item.node.files} />
        <StatusLabel item={item} formatTime={props.formatTime} />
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
        />
      ) : (
        <StatusLabel item={item} formatTime={props.formatTime} />
      )}
    </>
  );
}

function CauseCard(props: CauseCardProps) {
  const { item, narrow } = props;
  const isRuledOut = !item.isRoot && item.status === "ruled-out";
  const checking = !item.isRoot && item.status === "checking";
  const heightCls = !narrow ? "h-[86px]" : item.isRoot ? "h-[84px]" : "h-[64px] py-2";
  const gateHint = gateSrText(item);
  return (
    <button
      type="button"
      role="treeitem"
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
function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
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
  }, [ref]);
  return width;
}

function HeaderControls(props: {
  summary: TreeSummary;
  hideRuledOut: boolean;
  onToggleHide: () => void;
}) {
  const { summary } = props;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {summary.checkingCount > 0 && (
        <span className="inline-flex h-5 items-center gap-1 rounded-full bg-trail/12 px-2 text-[11px] font-medium text-trail-strong">
          <Loader2
            size={10}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
          排查中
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
          <span className="hidden @min-[30rem]/rct:inline">隐藏已排除</span>
          <span className="@min-[30rem]/rct:hidden">筛选</span>
        </button>
      )}
      <span className="text-xs text-muted-foreground">
        <span className="hidden @min-[30rem]/rct:inline">
          {summary.totalHypotheses} 项假设 · 已排除 {summary.ruledOutCount} 项
        </span>
        <span className="@min-[30rem]/rct:hidden">
          {summary.ruledOutCount}/{summary.totalHypotheses} 已排除
        </span>
      </span>
    </div>
  );
}

function TreeHeader(props: {
  title: string;
  summary: TreeSummary;
  hideRuledOut: boolean;
  onToggleHide: () => void;
}) {
  return (
    <div className={rctHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <GitFork size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {props.title}
        </span>
      </div>
      <HeaderControls
        summary={props.summary}
        hideRuledOut={props.hideRuledOut}
        onToggleHide={props.onToggleHide}
      />
    </div>
  );
}

function stripRootCauseProps(raw: RootCauseTreeProps) {
  const {
    failure: _f,
    title: _t,
    surface: _s,
    formatTime: _ft,
    onAction: _oa,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useTreeInteraction(
  summary: TreeSummary,
  narrow: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setFocusedId(id);
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (e.key === "Escape") return setSelectedId(null);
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
    [summary, narrow, containerRef],
  );

  const activeFocusId =
    focusedId && summary.byId.has(focusedId) ? focusedId : summary.defaultSelectedId;
  const activeItem =
    (selectedId ? summary.byId.get(selectedId) : undefined) ??
    summary.byId.get(summary.defaultSelectedId) ??
    summary.root;
  return { selectedId, activeFocusId, activeItem, handleSelect, handleKeyDown };
}

function TreeViewport(props: {
  narrow: boolean;
  layout: WideLayout;
  failure: FailureRoot;
  summary: TreeSummary;
  ui: ReturnType<typeof useTreeInteraction>;
  reduced: boolean;
  formatTime: (ms: number) => string;
}) {
  const { ui } = props;
  return (
    <div role="tree" aria-label={`故障分析：${props.failure.title}`}>
      {props.narrow ? (
        <NarrowTreeList
          failure={props.failure}
          summary={props.summary}
          selectedId={ui.selectedId}
          focusedId={ui.activeFocusId}
          formatTime={props.formatTime}
          onSelect={ui.handleSelect}
          onKeyDown={ui.handleKeyDown}
        />
      ) : (
        <WideTreeCanvas
          layout={props.layout}
          failure={props.failure}
          summary={props.summary}
          selectedId={ui.selectedId}
          focusedId={ui.activeFocusId}
          reduced={props.reduced}
          formatTime={props.formatTime}
          onSelect={ui.handleSelect}
          onKeyDown={ui.handleKeyDown}
        />
      )}
    </div>
  );
}

export function RootCauseTree(raw: RootCauseTreeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const width = useContainerWidth(containerRef);
  const narrow = width < 520;
  const [hideRuledOut, setHideRuledOut] = useState(false);
  const summary = useMemo(
    () => buildTreeSummary(raw.failure, hideRuledOut),
    [raw.failure, hideRuledOut],
  );
  const layout = useMemo(() => computeWideLayout(summary.root, width), [summary.root, width]);
  const ui = useTreeInteraction(summary, narrow, containerRef);
  const formatTime = raw.formatTime ?? formatDefaultTime;

  return (
    <div
      {...stripRootCauseProps(raw)}
      ref={containerRef}
      data-slot="root-cause-tree"
      data-surface={raw.surface ?? "clean"}
      className={cn(rctRoot, raw.className)}
    >
      <TreeHeader
        title={raw.title ?? "根因定位"}
        summary={summary}
        hideRuledOut={hideRuledOut}
        onToggleHide={() => setHideRuledOut((prev) => !prev)}
      />
      <TreeViewport
        narrow={narrow}
        layout={layout}
        failure={raw.failure}
        summary={summary}
        ui={ui}
        reduced={reduced}
        formatTime={formatTime}
      />
      <EvidencePanel
        item={ui.activeItem}
        summary={summary}
        formatTime={formatTime}
        reduced={reduced}
        onAction={raw.onAction}
      />
    </div>
  );
}
