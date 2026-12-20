// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export interface ToolAccessMapProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly MapAgent[];
  tools: readonly AccessTool[];
  agent?: string;
  defaultAgent?: string;
  onAgentChange?: (id: string) => void;
  onReplay?: (call: AccessToolCall, input: string, tool: AccessTool, agent: MapAgent) => void;
  title?: string;
  surface?: ToolAccessMapSurface;
}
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
  onStartEdit,
}: {
  call: AccessToolCall;
  canReplay: boolean;
  onStartEdit: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">输入参数</span>
        {canReplay && (
          <button
            type="button"
            onClick={onStartEdit}
            className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground hover:bg-muted/80"
          >
            编辑输入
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
        onStartEdit={props.onStartEdit}
      />
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label="编辑重放参数"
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
          <span>重放调用</span>
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2.5 py-1 text-xs text-muted-foreground"
        >
          取消
        </button>
      </div>
    </div>
  );
}

function CallListSidebar({
  calls,
  currentId,
  onPick,
}: {
  calls: readonly AccessToolCall[];
  currentId: string;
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
          <span>调用 #{idx + 1}</span>
          <span className="tabular-nums">{c.at ?? `${c.durationMs ?? 0}ms`}</span>
        </button>
      ))}
    </div>
  );
}

function formatCallOutput(call: AccessToolCall): string {
  if (call.error) return `错误：${call.error}`;
  if (call.output !== undefined) return formatJson(call.output);
  return "等待返回结果…";
}

interface ToolCallsDrawerProps {
  tool: AccessTool;
  agent: MapAgent;
  calls: readonly AccessToolCall[];
  onBack: () => void;
  onReplay?: (call: AccessToolCall, input: string, tool: AccessTool, agent: MapAgent) => void;
}

function DrawerTopBar({
  toolName,
  count,
  onBack,
}: {
  toolName: string;
  count: number;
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
        <span>返回权限地图</span>
      </button>
      <span className="text-xs font-semibold text-card-foreground">
        {toolName} · {count} 次调用
      </span>
    </div>
  );
}

function ToolCallsDrawer(props: ToolCallsDrawerProps) {
  const [selectedId, setSelectedId] = useState(props.calls.at(-1)?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const current = props.calls.find((c) => c.id === selectedId) ?? props.calls.at(-1);

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-3.5 ring-1 ring-border">
      <DrawerTopBar count={props.calls.length} onBack={props.onBack} toolName={props.tool.name} />
      {!current ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">该代理尚未调用此工具</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 @min-[34rem]/tam:grid-cols-[11rem_minmax(0,1fr)]">
          <CallListSidebar
            calls={props.calls}
            currentId={current.id}
            onPick={(id) => {
              setSelectedId(id);
              setEditing(false);
            }}
          />
          <div className="flex flex-col gap-2">
            <CallInputEditor
              call={current}
              canReplay={Boolean(props.onReplay)}
              draft={draft}
              editing={editing}
              onCancel={() => setEditing(false)}
              onDraftChange={setDraft}
              onStartEdit={() => {
                setDraft(formatJson(current.input));
                setEditing(true);
              }}
              onSubmit={() => {
                props.onReplay?.(current, draft, props.tool, props.agent);
                setEditing(false);
              }}
            />
            <span className="text-[11px] font-semibold text-muted-foreground">返回结果</span>
            <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
              {formatCallOutput(current)}
            </pre>
          </div>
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
const STATUS_META: Record<MapAgent["status"], { label: string; tone: string }> = {
  queued: { label: "排队中", tone: "bg-card text-muted-foreground ring-1 ring-border" },
  running: { label: "运行中", tone: "bg-card text-trail-strong ring-1 ring-trail-strong/40" },
  waiting: { label: "待人工确认", tone: "bg-card text-warning ring-1 ring-warning/45" },
  done: { label: "已完成", tone: "bg-card text-success ring-1 ring-success/45" },
  failed: { label: "失败", tone: "bg-card text-destructive ring-1 ring-destructive/45" },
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
  onChange: (id: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">选择智能体</legend>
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

function resolveToolSubtitle(allowed: boolean, last?: AccessToolCall): string {
  if (!allowed) return "无权限";
  if (!last) return "尚未调用";
  if (last.status === "failed") return "最近调用失败";
  if (last.status === "running") return "正在调用…";
  return `最近耗时 ${last.durationMs ?? 0}ms`;
}

function ToolNodeButton(props: { tool: AccessTool; access?: AgentToolAccess; onOpen: () => void }) {
  const { tool, access, onOpen } = props;
  const allowed = Boolean(access);
  const calls = access?.calls ?? [];
  const last = calls.at(-1);

  return (
    <button
      type="button"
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
            {calls.length}×
          </span>
        )}
      </span>
      <span
        className={cn(
          "truncate text-[11px]",
          last?.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {resolveToolSubtitle(allowed, last)}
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

function CenterAgentCard({ agent }: { agent: MapAgent }) {
  const meta = STATUS_META[agent.status];
  return (
    <div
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
            meta.tone,
          )}
        >
          {agent.status === "running" && <RunningSpinner />}
          <span>{meta.label}</span>
        </span>
      </div>
      {agent.task && <p className="m-0 text-xs leading-5 text-muted-foreground">{agent.task}</p>}
    </div>
  );
}
function stripAccessProps(raw: ToolAccessMapProps) {
  const {
    agents: _a,
    tools: _t,
    agent: _ag,
    defaultAgent: _da,
    onAgentChange: _oa,
    onReplay: _or,
    title: _ti,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function AccessMapGrid(props: {
  tools: ToolAccessMapProps["tools"];
  agent: ToolAccessMapProps["agents"][number];
  accessMap: Map<string, ToolAccessMapProps["agents"][number]["tools"][number]>;
  onOpenTool: (id: string) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const half = Math.ceil(props.tools.length / 2);
  const left = props.tools.slice(0, half);
  const right = props.tools.slice(half);
  const allowedIds = useMemo(() => new Set(props.accessMap.keys()), [props.accessMap]);
  return (
    <div
      ref={gridRef}
      className="relative grid grid-cols-1 gap-3 @min-[36rem]/tam:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] @min-[36rem]/tam:items-center @min-[36rem]/tam:gap-10"
    >
      <HubConnectorLines
        agentId={props.agent.id}
        allowedIds={allowedIds}
        gridRef={gridRef}
        reduced={reduced}
      />
      <div className="flex flex-col gap-2">
        {left.map((tool) => (
          <ToolNodeButton
            key={tool.id}
            tool={tool}
            access={props.accessMap.get(tool.id)}
            onOpen={() => props.onOpenTool(tool.id)}
          />
        ))}
      </div>
      <CenterAgentCard agent={props.agent} />
      <div className="flex flex-col gap-2">
        {right.map((tool) => (
          <ToolNodeButton
            key={tool.id}
            tool={tool}
            access={props.accessMap.get(tool.id)}
            onOpen={() => props.onOpenTool(tool.id)}
          />
        ))}
      </div>
    </div>
  );
}

function countAgentCalls(agent: ToolAccessMapProps["agents"][number]): number {
  return agent.tools.reduce((sum, t) => sum + (t.calls?.length ?? 0), 0);
}

function resolveActiveAgent(agents: ToolAccessMapProps["agents"], id: string) {
  return agents.find((a) => a.id === id) ?? agents[0];
}

function resolveOpened(
  tools: ToolAccessMapProps["tools"],
  openToolId: string | null,
  accessMap: Map<string, ToolAccessMapProps["agents"][number]["tools"][number]>,
) {
  const tool = openToolId ? (tools.find((t) => t.id === openToolId) ?? null) : null;
  const calls = tool ? (accessMap.get(tool.id)?.calls ?? []) : [];
  return { tool, calls };
}

function AccessMapHeader({
  title,
  activeAgent,
  totalTools,
}: {
  title?: string;
  activeAgent: MapAgent;
  totalTools: number;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
      <span className="text-sm font-semibold text-card-foreground">{title ?? "工具权限地图"}</span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {activeAgent.tools.length}/{totalTools} 个可用工具 · {countAgentCalls(activeAgent)} 次调用
      </span>
    </div>
  );
}

function useToolAccessState(raw: ToolAccessMapProps) {
  const [internalAgent, setInternalAgent] = useState(
    () => raw.defaultAgent ?? raw.agents[0]?.id ?? "",
  );
  const [openToolId, setOpenToolId] = useState<string | null>(null);
  const activeAgent = resolveActiveAgent(raw.agents, raw.agent ?? internalAgent);
  const accessMap = useMemo(
    () => new Map((activeAgent?.tools ?? []).map((t) => [t.id, t])),
    [activeAgent],
  );
  const selectAgent = (id: string) => {
    if (raw.agent === undefined) setInternalAgent(id);
    setOpenToolId(null);
    raw.onAgentChange?.(id);
  };
  return { activeAgent, accessMap, openToolId, setOpenToolId, selectAgent };
}

export function ToolAccessMap(raw: ToolAccessMapProps) {
  const { activeAgent, accessMap, openToolId, setOpenToolId, selectAgent } =
    useToolAccessState(raw);
  if (!activeAgent) return null;
  const opened = resolveOpened(raw.tools, openToolId, accessMap);

  return (
    <div
      {...stripAccessProps(raw)}
      data-slot="tool-access-map"
      data-surface={raw.surface ?? "clean"}
      className={cn(tamRoot, raw.className)}
    >
      <div className={tamFrame}>
        <AccessMapHeader
          activeAgent={activeAgent}
          title={raw.title}
          totalTools={raw.tools.length}
        />
        <div className="flex flex-col gap-3 rounded-xl group-data-[surface=classic]/tam:bg-card group-data-[surface=classic]/tam:p-3 group-data-[surface=classic]/tam:ring-1 group-data-[surface=classic]/tam:ring-border/80">
          <AgentTabs activeId={activeAgent.id} agents={raw.agents} onChange={selectAgent} />
          {opened.tool ? (
            <ToolCallsDrawer
              agent={activeAgent}
              calls={opened.calls}
              onBack={() => setOpenToolId(null)}
              onReplay={raw.onReplay}
              tool={opened.tool}
            />
          ) : (
            <AccessMapGrid
              accessMap={accessMap}
              agent={activeAgent}
              onOpenTool={setOpenToolId}
              tools={raw.tools}
            />
          )}
        </div>
      </div>
    </div>
  );
}
