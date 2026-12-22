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
import {
  ArrowLeft,
  Bell,
  Cloud,
  CreditCard,
  Database,
  FileText,
  GitBranch,
  Globe,
  Layers,
  MessageSquare,
  Play,
  ShieldAlert,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const tamRoot = "group/tam @container/tam w-full font-sans text-card-foreground";

export const tamFrame = [
  "p-1",
  "group-data-[surface=classic]/tam:rounded-[18px] group-data-[surface=classic]/tam:bg-muted/80 group-data-[surface=classic]/tam:p-2 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border",
].join(" ");

export const tamToolBtn = [
  "relative z-[1] m-0 flex w-full flex-col gap-0.5 rounded-xl border-0 bg-card px-3 py-2 text-start font-sans text-xs ring-1 ring-border/85 shadow-2xs transition-[opacity,box-shadow]",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");
export type ToolAccessMapSurface = "clean" | "classic";
export type MapAgentStatus = "queued" | "running" | "waiting" | "done" | "failed";

export interface AccessToolCall {
  id: string;
  status: "running" | "done" | "failed";
  input: unknown;
  output?: unknown;
  error?: string;
  at?: string;
  durationMs?: number;
}

export interface AgentToolAccess {
  id: string;
  calls?: readonly AccessToolCall[];
}

export interface MapAgent {
  id: string;
  name: string;
  model?: string;
  status: MapAgentStatus;
  task?: string;
  tools: readonly AgentToolAccess[];
}

export interface AccessTool {
  id: string;
  name: string;
  description?: string;
}

export interface ToolAccessMapData {
  agents: readonly MapAgent[];
  tools: readonly AccessTool[];
}

export interface ToolAccessReplayPayload {
  call: AccessToolCall;
  input: string;
  tool: AccessTool;
  agent: MapAgent;
}

export interface ToolAccessMapLabels extends DataStateLabels {
  title: string;
  summary: (allowed: number, total: number, calls: number) => string;
  selectAgent: string;
  statusQueued: string;
  statusRunning: string;
  statusWaiting: string;
  statusDone: string;
  statusFailed: string;
  toolUnauthorized: string;
  toolUncalled: string;
  toolFailed: string;
  toolRunning: string;
  toolDuration: (duration: string) => string;
  callCountBadge: (count: number) => string;
  backToMap: string;
  drawerTitle: (toolName: string, count: number) => string;
  noCalls: string;
  callIndex: (index: number) => string;
  inputHeading: string;
  outputHeading: string;
  editInput: string;
  editInputAria: string;
  replay: string;
  cancel: string;
  callError: (message: string) => string;
  waitingOutput: string;
}

export interface ToolAccessMapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (id: string) => void;
  openTool?: string | null;
  defaultOpenTool?: string | null;
  onOpenToolChange?: (toolId: string | null) => void;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
  formatValue?: (durationMs: number) => string;
  labels?: Partial<ToolAccessMapLabels>;
  surface?: ToolAccessMapSurface;
}

export type ToolAccessMapProps<TSource = ToolAccessMapData> = ToolAccessMapBaseProps &
  DataSourceProps<ToolAccessMapData, TSource>;
function formatJson(v: unknown): string {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

function CallInputReadonly({
  call,
  canReplay,
  labels,
  onStartEdit,
}: {
  call: AccessToolCall;
  canReplay: boolean;
  labels: ToolAccessMapLabels;
  onStartEdit: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">
          {labels.inputHeading}
        </span>
        {canReplay && (
          <button
            type="button"
            onClick={onStartEdit}
            className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground hover:bg-muted/80"
          >
            {labels.editInput}
          </button>
        )}
      </div>
      <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
        {formatJson(call.input)}
      </pre>
    </>
  );
}

interface CallInputEditorProps {
  call: AccessToolCall;
  editing: boolean;
  draft: string;
  canReplay: boolean;
  labels: ToolAccessMapLabels;
  onDraftChange: (v: string) => void;
  onStartEdit: () => void;
  onCancel: () => void;
  onSubmit: () => void;
}

function CallInputEditor(props: CallInputEditorProps) {
  if (!props.editing) {
    return (
      <CallInputReadonly
        call={props.call}
        canReplay={props.canReplay}
        labels={props.labels}
        onStartEdit={props.onStartEdit}
      />
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label={props.labels.editInputAria}
        value={props.draft}
        onChange={(e) => props.onDraftChange(e.target.value)}
        rows={4}
        className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={props.onSubmit}
          className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-trail-strong px-2.5 py-1 text-xs font-medium text-white"
        >
          <Play size={11} aria-hidden="true" />
          <span>{props.labels.replay}</span>
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2.5 py-1 text-xs text-muted-foreground"
        >
          {props.labels.cancel}
        </button>
      </div>
    </div>
  );
}

function CallListSidebar({
  calls,
  currentId,
  labels,
  formatValue,
  onPick,
}: {
  calls: readonly AccessToolCall[];
  currentId: string;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {calls.map((c, idx) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === currentId}
          onClick={() => onPick(c.id)}
          className={cn(
            "m-0 flex cursor-pointer appearance-none items-center justify-between rounded-lg border-0 px-2.5 py-1.5 text-start text-xs",
            c.id === currentId
              ? "bg-muted font-semibold text-card-foreground"
              : "bg-transparent text-muted-foreground hover:bg-muted/50",
          )}
        >
          <span>{labels.callIndex(idx + 1)}</span>
          <span className="tabular-nums">{c.at ?? formatValue(c.durationMs ?? 0)}</span>
        </button>
      ))}
    </div>
  );
}

function formatCallOutput(call: AccessToolCall, labels: ToolAccessMapLabels): string {
  if (call.error) return labels.callError(call.error);
  if (call.output !== undefined) return formatJson(call.output);
  return labels.waitingOutput;
}

interface ToolCallsDrawerProps {
  tool: AccessTool;
  agent: MapAgent;
  calls: readonly AccessToolCall[];
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onBack: () => void;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
}

function DrawerTopBar({
  toolName,
  count,
  labels,
  onBack,
}: {
  toolName: string;
  count: number;
  labels: ToolAccessMapLabels;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
      <button
        type="button"
        onClick={onBack}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-medium text-trail-strong hover:underline"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        <span>{labels.backToMap}</span>
      </button>
      <span className="text-xs font-semibold text-card-foreground">
        {labels.drawerTitle(toolName, count)}
      </span>
    </div>
  );
}

function CallDetailPanel({
  current,
  tool,
  agent,
  labels,
  editing,
  draft,
  onReplay,
  onCancel,
  onDraftChange,
  onStartEdit,
  onFinishEdit,
}: {
  current: AccessToolCall;
  tool: AccessTool;
  agent: MapAgent;
  labels: ToolAccessMapLabels;
  editing: boolean;
  draft: string;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
  onCancel: () => void;
  onDraftChange: (v: string) => void;
  onStartEdit: () => void;
  onFinishEdit: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <CallInputEditor
        call={current}
        canReplay={Boolean(onReplay)}
        draft={draft}
        editing={editing}
        labels={labels}
        onCancel={onCancel}
        onDraftChange={onDraftChange}
        onStartEdit={onStartEdit}
        onSubmit={() => {
          onReplay?.({ call: current, input: draft, tool, agent });
          onFinishEdit();
        }}
      />
      <span className="text-[11px] font-semibold text-muted-foreground">
        {labels.outputHeading}
      </span>
      <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
        {formatCallOutput(current, labels)}
      </pre>
    </div>
  );
}

function useDrawerState(calls: readonly AccessToolCall[]) {
  const [selectedId, setSelectedId] = useState(calls.at(-1)?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const current = calls.find((c) => c.id === selectedId) ?? calls.at(-1);
  const pickCall = (id: string) => {
    setSelectedId(id);
    setEditing(false);
  };
  const startEdit = () => {
    if (!current) return;
    setDraft(formatJson(current.input));
    setEditing(true);
  };
  return { current, editing, draft, setDraft, setEditing, pickCall, startEdit };
}

function ToolCallsDrawer(props: ToolCallsDrawerProps) {
  const s = useDrawerState(props.calls);
  return (
    <div
      data-slot="tool-access-map-drawer"
      className="flex flex-col gap-3 rounded-xl bg-card p-3.5 ring-1 ring-border"
    >
      <DrawerTopBar
        count={props.calls.length}
        labels={props.labels}
        onBack={props.onBack}
        toolName={props.tool.name}
      />
      {!s.current ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">{props.labels.noCalls}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 @min-[34rem]/tam:grid-cols-[11rem_minmax(0,1fr)]">
          <CallListSidebar
            calls={props.calls}
            currentId={s.current.id}
            formatValue={props.formatValue}
            labels={props.labels}
            onPick={s.pickCall}
          />
          <CallDetailPanel
            agent={props.agent}
            current={s.current}
            draft={s.draft}
            editing={s.editing}
            labels={props.labels}
            onCancel={() => s.setEditing(false)}
            onDraftChange={s.setDraft}
            onFinishEdit={() => s.setEditing(false)}
            onReplay={props.onReplay}
            onStartEdit={s.startEdit}
            tool={props.tool}
          />
        </div>
      )}
    </div>
  );
}
interface HubEdge {
  id: string;
  d: string;
  allowed: boolean;
  active: boolean;
  cx: number;
  cy: number;
}

function roundedElbowPath(x0: number, y0: number, x1: number, y1: number): string {
  const mx = (x0 + x1) / 2;
  const dy = y1 - y0;
  if (Math.abs(dy) < 2) return `M ${x0} ${y0} L ${x1} ${y1}`;
  const r = Math.min(10, Math.abs(dy) / 2, Math.abs(x1 - x0) / 4);
  const sy = dy > 0 ? 1 : -1;
  const sx = x1 > x0 ? 1 : -1;
  return [
    `M ${x0} ${y0}`,
    `L ${mx - sx * r} ${y0}`,
    `Q ${mx} ${y0} ${mx} ${y0 + sy * r}`,
    `L ${mx} ${y1 - sy * r}`,
    `Q ${mx} ${y1} ${mx + sx * r} ${y1}`,
    `L ${x1} ${y1}`,
  ].join(" ");
}

function measureHubEdges(el: HTMLDivElement, allowedIds: Set<string>) {
  const root = el.getBoundingClientRect();
  const centerEl = el.querySelector<HTMLElement>("[data-tam-center]");
  if (!centerEl) return { width: root.width, height: root.height, edges: [] as HubEdge[] };
  const cr = centerEl.getBoundingClientRect();
  const cLeft = cr.left - root.left;
  const cRight = cr.right - root.left;
  const cMidY = cr.top + cr.height / 2 - root.top;
  const edges: HubEdge[] = [];
  el.querySelectorAll<HTMLElement>("[data-tam-tool]").forEach((node) => {
    const id = node.dataset.tamTool;
    if (!id) return;
    const nr = node.getBoundingClientRect();
    const isLeft = nr.right <= cr.left + 8;
    const x0 = isLeft ? nr.right - root.left : nr.left - root.left;
    const y0 = nr.top + nr.height / 2 - root.top;
    const x1 = isLeft ? cLeft : cRight;
    edges.push({
      id,
      d: roundedElbowPath(x0, y0, x1, cMidY),
      allowed: allowedIds.has(id),
      active: node.dataset.tamCalled === "true",
      cx: x1,
      cy: cMidY,
    });
  });
  return { width: root.width, height: root.height, edges };
}

function useMeasuredHubEdges(gridRef: RefObject<HTMLDivElement | null>, allowedIds: Set<string>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [edges, setEdges] = useState<HubEdge[]>([]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const update = () => {
      const res = measureHubEdges(el, allowedIds);
      setSize({ width: res.width, height: res.height });
      setEdges(res.edges);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gridRef, allowedIds]);

  const joints = Array.from(
    new Map(
      edges.map((e) => [`${Math.round(e.cx)}-${Math.round(e.cy)}`, { cx: e.cx, cy: e.cy }]),
    ).values(),
  );
  return { size, edges, joints };
}

function HubConnectorLines({
  gridRef,
  agentId,
  allowedIds,
  reduced,
}: {
  gridRef: RefObject<HTMLDivElement | null>;
  agentId: string;
  allowedIds: Set<string>;
  reduced: boolean;
}) {
  const { size, edges, joints } = useMeasuredHubEdges(gridRef, allowedIds);
  if (size.width < 10 || size.height < 10) return null;

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 hidden @min-[36rem]/tam:block"
    >
      {edges.map((edge, idx) => (
        <motion.path
          key={`${agentId}-${edge.id}`}
          d={edge.d}
          fill="none"
          stroke={edge.allowed ? "var(--ui-trail)" : "var(--ui-border)"}
          strokeWidth={edge.allowed ? 1.5 : 1.15}
          strokeDasharray={edge.allowed ? undefined : "3 3"}
          opacity={edge.allowed ? (edge.active ? 0.9 : 0.65) : 0.7}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.35, delay: idx * 0.03 }}
        />
      ))}
      {joints.map((pt, i) => (
        <circle
          key={i}
          cx={pt.cx}
          cy={pt.cy}
          r={3.5}
          fill="var(--ui-card)"
          stroke="var(--ui-trail)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
export const DEFAULT_TOOL_ACCESS_MAP_LABELS: ToolAccessMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "工具权限地图",
  summary: (allowed, total, calls) => `${allowed}/${total} 个可用工具 · ${calls} 次调用`,
  selectAgent: "选择智能体",
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusWaiting: "待人工确认",
  statusDone: "已完成",
  statusFailed: "失败",
  toolUnauthorized: "无权限",
  toolUncalled: "尚未调用",
  toolFailed: "最近调用失败",
  toolRunning: "正在调用…",
  toolDuration: (duration) => `最近耗时 ${duration}`,
  callCountBadge: (count) => `${count}×`,
  backToMap: "返回权限地图",
  drawerTitle: (toolName, count) => `${toolName} · ${count} 次调用`,
  noCalls: "该代理尚未调用此工具",
  callIndex: (index) => `调用 #${index}`,
  inputHeading: "输入参数",
  outputHeading: "返回结果",
  editInput: "编辑输入",
  editInputAria: "编辑重放参数",
  replay: "重放调用",
  cancel: "取消",
  callError: (message) => `错误：${message}`,
  waitingOutput: "等待返回结果…",
};

export function defaultFormatDuration(ms: number): string {
  return `${ms}ms`;
}

function resolveAgentStatusLabel(status: MapAgentStatus, labels: ToolAccessMapLabels): string {
  if (status === "queued") return labels.statusQueued;
  if (status === "running") return labels.statusRunning;
  if (status === "waiting") return labels.statusWaiting;
  if (status === "done") return labels.statusDone;
  return labels.statusFailed;
}

export function countAgentCalls(agent: MapAgent): number {
  return agent.tools.reduce((sum, t) => sum + (t.calls?.length ?? 0), 0);
}
const STATUS_TONE: Record<MapAgent["status"], string> = {
  queued: "bg-card text-muted-foreground ring-1 ring-border",
  running: "bg-card text-trail-strong ring-1 ring-trail-strong/40",
  waiting: "bg-card text-warning ring-1 ring-warning/45",
  done: "bg-card text-success ring-1 ring-success/45",
  failed: "bg-card text-destructive ring-1 ring-destructive/45",
};

function AgentPixelGlyph({ active = true }: { active?: boolean }) {
  const opacities = [0.35, 1, 0.35, 1, 0.25, 1, 0.35, 1, 0.35];
  return (
    <span aria-hidden="true" className="inline-grid size-3 shrink-0 grid-cols-3 gap-[1px]">
      {opacities.map((opacity, idx) => (
        <span
          className={cn("rounded-[0.5px]", active ? "bg-trail-strong" : "bg-muted-foreground")}
          key={idx}
          style={{ opacity }}
        />
      ))}
    </span>
  );
}

const TOOL_GLYPH_RULES: readonly { tokens: readonly string[]; Icon: typeof Wrench }[] = [
  { tokens: ["git"], Icon: GitBranch },
  { tokens: ["term", "shell", "bash", "cli"], Icon: Terminal },
  { tokens: ["stripe", "pay", "bill"], Icon: CreditCard },
  { tokens: ["web", "search", "browser"], Icon: Globe },
  { tokens: ["crm", "customer", "user"], Icon: Users },
  { tokens: ["slack", "chat", "msg"], Icon: MessageSquare },
  { tokens: ["linear", "issue", "jira"], Icon: Layers },
  { tokens: ["sql", "postgres", "db", "database"], Icon: Database },
  { tokens: ["pager", "alert"], Icon: Bell },
  { tokens: ["notion", "doc"], Icon: FileText },
  { tokens: ["sentry", "sec"], Icon: ShieldAlert },
  { tokens: ["aws", "cloud", "deploy"], Icon: Cloud },
];

function ToolBrandGlyph({ tool, allowed }: { tool: AccessTool; allowed: boolean }) {
  const key = `${tool.id} ${tool.name}`.toLowerCase();
  const matched = TOOL_GLYPH_RULES.find((r) => r.tokens.some((t) => key.includes(t)));
  const Icon = matched?.Icon ?? Wrench;
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", allowed ? "text-trail-strong" : "text-muted-foreground")}
    />
  );
}

function AgentTabs(props: {
  agents: readonly MapAgent[];
  activeId: string;
  legendLabel: string;
  onChange: (id: string) => void;
}) {
  const name = useId();
  return (
    <fieldset
      data-slot="tool-access-map-tabs"
      className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
    >
      <legend className="sr-only">{props.legendLabel}</legend>
      {props.agents.map((a) => {
        const active = a.id === props.activeId;
        return (
          <label
            key={a.id}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors group-data-[surface=classic]/tam:rounded-full",
              active
                ? "bg-card text-card-foreground ring-1 ring-border shadow-2xs"
                : "bg-muted/50 text-card-foreground/80 hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={a.id}
              checked={active}
              onChange={() => props.onChange(a.id)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            <AgentPixelGlyph active={active} />
            <span>{a.name}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function resolveToolSubtitle(
  allowed: boolean,
  labels: ToolAccessMapLabels,
  formatValue: (ms: number) => string,
  last?: AccessToolCall,
): string {
  if (!allowed) return labels.toolUnauthorized;
  if (!last) return labels.toolUncalled;
  if (last.status === "failed") return labels.toolFailed;
  if (last.status === "running") return labels.toolRunning;
  return labels.toolDuration(formatValue(last.durationMs ?? 0));
}

function ToolNodeButton(props: {
  tool: AccessTool;
  access?: AgentToolAccess;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpen: () => void;
}) {
  const { tool, access, labels, formatValue, onOpen } = props;
  const allowed = Boolean(access);
  const calls = access?.calls ?? [];
  const last = calls.at(-1);

  return (
    <button
      type="button"
      data-slot="tool-access-map-tool"
      data-tam-tool={tool.id}
      data-tam-called={calls.length > 0 ? "true" : "false"}
      disabled={!allowed}
      onClick={onOpen}
      className={cn(
        tamToolBtn,
        allowed
          ? "cursor-pointer hover:ring-trail-strong/60"
          : "cursor-not-allowed bg-muted/40 opacity-55 shadow-none",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-card-foreground">
          <ToolBrandGlyph allowed={allowed} tool={tool} />
          <span className="truncate">{tool.name}</span>
        </span>
        {calls.length > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {labels.callCountBadge(calls.length)}
          </span>
        )}
      </span>
      <span
        className={cn(
          "truncate text-[11px]",
          last?.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {resolveToolSubtitle(allowed, labels, formatValue, last)}
      </span>
    </button>
  );
}

function RunningSpinner() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 12 12"
      className="animate-spin motion-reduce:animate-none"
    >
      <circle
        cx="6"
        cy="6"
        r="4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.25"
      />
      <path
        d="M6 1.5A4.5 4.5 0 0 1 10.5 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CenterAgentCard({ agent, labels }: { agent: MapAgent; labels: ToolAccessMapLabels }) {
  return (
    <div
      data-slot="tool-access-map-agent"
      data-tam-center="true"
      className="relative z-[2] flex flex-col gap-2 rounded-2xl bg-card p-3.5 ring-1 ring-border shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <AgentPixelGlyph active />
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-semibold text-card-foreground">{agent.name}</p>
            {agent.model && <p className="m-0 text-[11px] text-muted-foreground">{agent.model}</p>}
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
            STATUS_TONE[agent.status],
          )}
        >
          {agent.status === "running" && <RunningSpinner />}
          <span>{resolveAgentStatusLabel(agent.status, labels)}</span>
        </span>
      </div>
      {agent.task && <p className="m-0 text-xs leading-5 text-muted-foreground">{agent.task}</p>}
    </div>
  );
}
function stripAccessProps<TSource>(raw: ToolAccessMapProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _ory,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    agent: _ag,
    defaultAgent: _da,
    onAgentChange: _oa,
    openTool: _ot,
    defaultOpenTool: _dot,
    onOpenToolChange: _oot,
    onReplay: _or,
    formatValue: _fv,
    labels: _lb,
    title: _ti,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function ToolColumn(p: {
  tools: readonly AccessTool[];
  accessMap: Map<string, AgentToolAccess>;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpenTool: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {p.tools.map((tool) => (
        <ToolNodeButton
          key={tool.id}
          tool={tool}
          access={p.accessMap.get(tool.id)}
          formatValue={p.formatValue}
          labels={p.labels}
          onOpen={() => p.onOpenTool(tool.id)}
        />
      ))}
    </div>
  );
}

function AccessMapGrid(props: {
  tools: readonly AccessTool[];
  agent: MapAgent;
  accessMap: Map<string, AgentToolAccess>;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onOpenTool: (id: string) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const half = Math.ceil(props.tools.length / 2);
  const allowedIds = useMemo(() => new Set(props.accessMap.keys()), [props.accessMap]);
  return (
    <div
      ref={gridRef}
      data-slot="tool-access-map-grid"
      className="relative grid grid-cols-1 gap-3 @min-[36rem]/tam:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] @min-[36rem]/tam:items-center @min-[36rem]/tam:gap-10"
    >
      <HubConnectorLines
        agentId={props.agent.id}
        allowedIds={allowedIds}
        gridRef={gridRef}
        reduced={reduced}
      />
      <ToolColumn {...props} tools={props.tools.slice(0, half)} />
      <CenterAgentCard agent={props.agent} labels={props.labels} />
      <ToolColumn {...props} tools={props.tools.slice(half)} />
    </div>
  );
}

function AccessMapHeader({
  titleId,
  title,
  summary,
}: {
  titleId: string;
  title: ReactNode;
  summary: string | null;
}) {
  return (
    <div
      data-slot="tool-access-map-header"
      className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <span id={titleId} className="text-sm font-semibold text-card-foreground">
        {title}
      </span>
      {summary && <span className="text-xs text-muted-foreground tabular-nums">{summary}</span>}
    </div>
  );
}

function useAccessSelection(raw: ToolAccessMapBaseProps, agents: readonly MapAgent[]) {
  const [internalAgent, setInternalAgent] = useState(() => raw.defaultAgent ?? agents[0]?.id ?? "");
  const [internalToolId, setInternalToolId] = useState<string | null>(
    () => raw.defaultOpenTool ?? null,
  );
  const activeAgent = agents.find((a) => a.id === (raw.agent ?? internalAgent)) ?? agents[0];
  const openToolId = raw.openTool !== undefined ? raw.openTool : internalToolId;

  const setOpenTool = (toolId: string | null) => {
    if (raw.openTool === undefined) setInternalToolId(toolId);
    raw.onOpenToolChange?.(toolId);
  };

  const selectAgent = (id: string) => {
    if (raw.agent === undefined) setInternalAgent(id);
    setOpenTool(null);
    raw.onAgentChange?.(id);
  };

  return { activeAgent, openToolId, setOpenTool, selectAgent };
}

interface AccessMapContentProps {
  data: ToolAccessMapData;
  activeAgent: MapAgent;
  openToolId: string | null;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onSelectAgent: (id: string) => void;
  onOpenTool: (id: string | null) => void;
  onReplay?: ToolAccessMapBaseProps["onReplay"];
}

function AccessMapContent(p: AccessMapContentProps) {
  const accessMap = useMemo(
    () => new Map(p.activeAgent.tools.map((t) => [t.id, t])),
    [p.activeAgent],
  );
  const openedTool = p.openToolId
    ? (p.data.tools.find((t) => t.id === p.openToolId) ?? null)
    : null;
  const openedCalls = openedTool ? (accessMap.get(openedTool.id)?.calls ?? []) : [];

  return (
    <>
      <AgentTabs
        activeId={p.activeAgent.id}
        agents={p.data.agents}
        legendLabel={p.labels.selectAgent}
        onChange={p.onSelectAgent}
      />
      {openedTool ? (
        <ToolCallsDrawer
          agent={p.activeAgent}
          calls={openedCalls}
          formatValue={p.formatValue}
          labels={p.labels}
          onBack={() => p.onOpenTool(null)}
          onReplay={p.onReplay}
          tool={openedTool}
        />
      ) : (
        <AccessMapGrid
          accessMap={accessMap}
          agent={p.activeAgent}
          formatValue={p.formatValue}
          labels={p.labels}
          onOpenTool={p.onOpenTool}
          tools={p.data.tools}
        />
      )}
    </>
  );
}

function computeAccessSummary(
  status: DataStatus,
  data: ToolAccessMapData | undefined,
  activeAgent: MapAgent | undefined,
  labels: ToolAccessMapLabels,
): string | null {
  if (status !== "success" || !data || !activeAgent) return null;
  return labels.summary(activeAgent.tools.length, data.tools.length, countAgentCalls(activeAgent));
}

function AccessMapBody({
  raw,
  data,
  activeAgent,
  openToolId,
  status,
  labels,
  onSelectAgent,
  onOpenTool,
}: {
  raw: ToolAccessMapBaseProps;
  data: ToolAccessMapData | undefined;
  activeAgent: MapAgent | undefined;
  openToolId: string | null;
  status: DataStatus;
  labels: ToolAccessMapLabels;
  onSelectAgent: (id: string) => void;
  onOpenTool: (id: string | null) => void;
}) {
  return (
    <div
      data-slot="tool-access-map-body"
      className="flex flex-col gap-3 rounded-xl group-data-[surface=classic]/tam:bg-card group-data-[surface=classic]/tam:p-3 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border/80"
    >
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={3}
      >
        {data && activeAgent && (
          <AccessMapContent
            data={data}
            activeAgent={activeAgent}
            openToolId={openToolId}
            labels={labels}
            formatValue={raw.formatValue ?? defaultFormatDuration}
            onSelectAgent={onSelectAgent}
            onOpenTool={onOpenTool}
            onReplay={raw.onReplay}
          />
        )}
      </DataState>
    </div>
  );
}

export function ToolAccessMap<TSource = ToolAccessMapData>(raw: ToolAccessMapProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.agents.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_ACCESS_MAP_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();
  const sel = useAccessSelection(raw, data?.agents ?? []);
  const summary = computeAccessSummary(status, data, sel.activeAgent, labels);

  return (
    <article
      {...stripAccessProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="tool-access-map"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(tamRoot, raw.className)}
    >
      <div className={tamFrame}>
        <AccessMapHeader titleId={titleId} title={raw.title ?? labels.title} summary={summary} />
        <AccessMapBody
          raw={raw}
          data={data}
          activeAgent={sel.activeAgent}
          openToolId={sel.openToolId}
          status={status}
          labels={labels}
          onSelectAgent={sel.selectAgent}
          onOpenTool={sel.setOpenTool}
        />
      </div>
    </article>
  );
}
