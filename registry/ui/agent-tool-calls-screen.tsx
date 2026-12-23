// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentToolCallsScreen：单智能体工具调用组织图工作台。
 * 上方以组织架构树形态展示中心智能体与全部挂接工具节点（高亮调用中、故障一键修复、暂停/连接切换），
 * 下方展示按时间排列的工具调用日志表，支持点击任意调用行展开查看结构化入参（Input）与出参（Output）。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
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
import { cva } from "class-variance-authority";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Pause,
  Play,
  Plug,
  RotateCw,
  Terminal,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentToolCallsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentToolNodeCardVariants = cva(
  "box-border flex h-[142px] w-[216px] flex-col justify-between rounded-xl border-0 p-3 text-left transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        connected: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        calling: "bg-card shadow-[0_0_0_1px_var(--ui-signal)]",
        paused: "bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-border)]",
        failed: "bg-destructive/[0.04] shadow-[0_0_0_0.5px_var(--ui-destructive)]",
      },
      filtered: {
        false: "",
        true: "ring-1 ring-signal",
      },
    },
    defaultVariants: { status: "connected", filtered: false },
  },
);

export const agentToolStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        calling: "bg-info/12 text-info",
        paused: "bg-secondary text-muted-foreground",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "connected" },
  },
);

export const agentToolCallStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "success" },
  },
);

export const toolResolveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2 text-[11px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolToggleButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolCallCodeBlockClass =
  "m-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]";

export const toolCallsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 挂接工具节点的当前运行状态 */
export type AgentToolNodeStatus = "connected" | "calling" | "paused" | "failed";

/** 工具调用日志执行状态 */
export type AgentToolCallStatus = "running" | "success" | "failed";

/** 工具入参或出参载荷 */
export type AgentToolPayload = string | Readonly<Record<string, unknown>>;

/** 组织图顶部的中心智能体信息 */
export interface AgentToolCentralAgent {
  id: string;
  name: string;
  role: string;
  model: string;
  description?: string;
}

/** 挂接在中心智能体下的工具节点 */
export interface AgentToolNode {
  id: string;
  name: string;
  category: string;
  endpoint?: string;
  status: AgentToolNodeStatus;
  callsCount: number;
  avgLatencyMs?: number;
  errorMessage?: string;
}

/** 按时间顺序记录的单次工具调用日志 */
export interface AgentToolCallLog {
  id: string;
  toolId: string;
  toolName: string;
  method: string;
  timestamp: string;
  durationMs: number;
  status: AgentToolCallStatus;
  input: AgentToolPayload;
  output: AgentToolPayload;
  errorDetail?: string;
}

/** AgentToolCallsScreen 数据模型 */
export interface AgentToolCallsData {
  title: string;
  subtitle?: string;
  agent: AgentToolCentralAgent;
  tools: readonly AgentToolNode[];
  calls: readonly AgentToolCallLog[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentToolCallsLabels extends DataStateLabels {
  orgTreeRegionLabel: string;
  logsRegionLabel: string;
  connectedSummary: (connected: string, total: string) => string;
  failedSummary: (count: string) => string;
  callsSummary: (count: string) => string;
  toolStatusConnected: string;
  toolStatusCalling: string;
  toolStatusPaused: string;
  toolStatusFailed: string;
  callStatusRunning: string;
  callStatusSuccess: string;
  callStatusFailed: string;
  pauseToolAction: string;
  connectToolAction: string;
  resolveFailureAction: string;
  filterByToolLabel: (toolName: string) => string;
  clearFilterAction: string;
  logsHeading: string;
  logsEmptyHint: string;
  columnTime: string;
  columnTool: string;
  columnMethod: string;
  columnDuration: string;
  columnStatus: string;
  inputHeading: string;
  outputHeading: string;
  errorDetailHeading: string;
  durationLabel: (ms: string) => string;
  toolCallsCountLabel: (count: string) => string;
}

export interface AgentToolCallsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 切换工具暂停/连接状态时触发，第二个参数表示切换后是否启用连接 */
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  /** 点击故障工具的一键排查/解决入口时触发 */
  onResolveFailure?: (toolId: string) => void;
  /** 受控当前展开的工具调用日志 ID */
  selectedCallId?: string;
  /** 非受控初始展开的工具调用日志 ID */
  defaultSelectedCallId?: string;
  /** 点击某条工具调用日志行时触发 */
  onSelectCall?: (call: AgentToolCallLog) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentToolCallsLabels>;
}

export type AgentToolCallsScreenProps<TSource = AgentToolCallsData> =
  AgentToolCallsScreenBaseProps & DataSourceProps<AgentToolCallsData, TSource>;
const TOOL_AGENT_WIDTH = 280;
const TOOL_AGENT_HEIGHT = 76;
const TOOL_NODE_WIDTH = 216;
const TOOL_NODE_HEIGHT = 142;

export const DEFAULT_AGENT_TOOL_CALLS_LABELS: AgentToolCallsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  orgTreeRegionLabel: "智能体与工具连接组织架构图",
  logsRegionLabel: "工具调用时间序日志表",
  connectedSummary: (connected, total) => `${connected}/${total} 工具就绪`,
  failedSummary: (count) => `${count} 项故障`,
  callsSummary: (count) => `${count} 次调用`,
  toolStatusConnected: "已连接",
  toolStatusCalling: "调用中",
  toolStatusPaused: "已暂停",
  toolStatusFailed: "故障",
  callStatusRunning: "调用中",
  callStatusSuccess: "成功",
  callStatusFailed: "失败",
  pauseToolAction: "暂停",
  connectToolAction: "恢复连接",
  resolveFailureAction: "一键排查修复",
  filterByToolLabel: (toolName) => `按 ${toolName} 筛选调用日志`,
  clearFilterAction: "显示全部工具",
  logsHeading: "工具调用日志",
  logsEmptyHint: "当前筛选条件下暂无工具调用记录",
  columnTime: "时间",
  columnTool: "工具",
  columnMethod: "调用方法",
  columnDuration: "耗时",
  columnStatus: "状态",
  inputHeading: "入参 (Input)",
  outputHeading: "出参 (Output)",
  errorDetailHeading: "故障诊断",
  durationLabel: (ms) => `${ms} ms`,
  toolCallsCountLabel: (count) => `${count} 次`,
};

const formatToolNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentToolCallsDataEmpty = (data?: AgentToolCallsData): boolean => {
  if (!data) return true;
  return data.tools.length === 0 && data.calls.length === 0;
};

const getToolNodeStatusLabel = (
  status: AgentToolNodeStatus,
  labels: AgentToolCallsLabels,
): string => {
  const map: Record<AgentToolNodeStatus, string> = {
    connected: labels.toolStatusConnected,
    calling: labels.toolStatusCalling,
    paused: labels.toolStatusPaused,
    failed: labels.toolStatusFailed,
  };
  return map[status];
};

const getToolCallStatusLabel = (
  status: AgentToolCallStatus,
  labels: AgentToolCallsLabels,
): string => {
  const map: Record<AgentToolCallStatus, string> = {
    running: labels.callStatusRunning,
    success: labels.callStatusSuccess,
    failed: labels.callStatusFailed,
  };
  return map[status];
};

const formatToolPayload = (payload: AgentToolPayload): string => {
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return "{}";
  }
};

interface ToolOrgLayout {
  width: number;
  height: number;
  agentX: number;
  agentY: number;
  toolPositions: readonly { tool: AgentToolNode; x: number; y: number }[];
}

const computeToolOrgLayout = (tools: readonly AgentToolNode[]): ToolOrgLayout => {
  const gap = 24;
  const paddingX = 32;
  const count = Math.max(1, tools.length);
  const rowWidth = count * TOOL_NODE_WIDTH + (count - 1) * gap;
  const width = Math.max(760, rowWidth + paddingX * 2);
  const agentY = 20;
  const agentX = Math.round((width - TOOL_AGENT_WIDTH) / 2);
  const toolY = agentY + TOOL_AGENT_HEIGHT + 58;
  const startX = Math.round((width - rowWidth) / 2);
  const toolPositions = tools.map((tool, index) => ({
    tool,
    x: startX + index * (TOOL_NODE_WIDTH + gap),
    y: toolY,
  }));
  return {
    width,
    height: toolY + TOOL_NODE_HEIGHT + 24,
    agentX,
    agentY,
    toolPositions,
  };
};

const computeToolConnectorPath = (
  agentX: number,
  agentY: number,
  toolX: number,
  toolY: number,
): { path: string; startX: number; startY: number; endX: number; endY: number } => {
  const startX = agentX + TOOL_AGENT_WIDTH / 2;
  const startY = agentY + TOOL_AGENT_HEIGHT;
  const endX = toolX + TOOL_NODE_WIDTH / 2;
  const endY = toolY;
  const midY = Math.round((startY + endY) / 2);
  const path = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
  return { path, startX, startY, endX, endY };
};

const computeToolSummary = (tools: readonly AgentToolNode[]) => {
  let readyCount = 0;
  let failedCount = 0;
  let callingCount = 0;
  for (const tool of tools) {
    if (tool.status === "connected" || tool.status === "calling") readyCount += 1;
    if (tool.status === "calling") callingCount += 1;
    if (tool.status === "failed") failedCount += 1;
  }
  return { readyCount, failedCount, callingCount, totalCount: tools.length };
};

const useToolCallsControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentToolCallsProps = (
  props: AgentToolCallsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    onToggleTool: _ott,
    onResolveFailure: _orf,
    selectedCallId: _sci,
    defaultSelectedCallId: _dsci,
    onSelectCall: _osc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface ToolCallsHeaderProps {
  title: string;
  subtitle?: string;
  readyCount: number;
  totalTools: number;
  failedCount: number;
  totalCalls: number;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
}

const ToolCallsHeaderBar = (props: ToolCallsHeaderProps) => (
  <header
    data-slot="agent-tool-calls-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Wrench className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{props.title}</h2>
      </div>
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
          {props.subtitle}
        </p>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Plug className="size-3 text-success" aria-hidden="true" />
        {props.labels.connectedSummary(
          formatToolNumber(props.readyCount, props.formatValue),
          formatToolNumber(props.totalTools, props.formatValue),
        )}
      </span>
      {props.failedCount > 0 && (
        <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-destructive/12 px-2 font-mono text-[11px] font-medium text-destructive tabular-nums">
          <AlertTriangle className="size-3" aria-hidden="true" />
          {props.labels.failedSummary(formatToolNumber(props.failedCount, props.formatValue))}
        </span>
      )}
      <span className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        <Activity className="size-3 text-muted-foreground" aria-hidden="true" />
        {props.labels.callsSummary(formatToolNumber(props.totalCalls, props.formatValue))}
      </span>
    </div>
  </header>
);
interface ToolOrgTreePaneProps {
  regionLabel: string;
  agent: AgentToolCentralAgent;
  tools: readonly AgentToolNode[];
  filteredToolId: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onToggleFilterTool: (toolId: string) => void;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}

const resolveToolEdgeStroke = (
  status: AgentToolNodeStatus,
): { stroke: string; strokeWidth: number; dashed: boolean } => {
  if (status === "calling") return { stroke: "var(--ui-signal)", strokeWidth: 2, dashed: false };
  if (status === "failed") {
    return { stroke: "var(--ui-destructive)", strokeWidth: 1.75, dashed: false };
  }
  if (status === "paused") return { stroke: "var(--ui-border)", strokeWidth: 1.5, dashed: true };
  return { stroke: "var(--ui-success)", strokeWidth: 1.5, dashed: false };
};

const ToolStatusIcon = ({ status }: { status: AgentToolNodeStatus }) => {
  if (status === "calling") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "failed") return <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "paused") return <Pause className="size-3 shrink-0" aria-hidden="true" />;
  return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
};

const ToolOrgConnectorsSvg = ({ layout }: { layout: ReturnType<typeof computeToolOrgLayout> }) => (
  <svg
    width={layout.width}
    height={layout.height}
    aria-hidden="true"
    data-slot="agent-tool-org-edges"
    className="pointer-events-none absolute inset-0 overflow-visible"
  >
    {layout.toolPositions.map(({ tool, x, y }) => {
      const geo = computeToolConnectorPath(layout.agentX, layout.agentY, x, y);
      const style = resolveToolEdgeStroke(tool.status);
      return (
        <g key={tool.id} data-edge-status={tool.status}>
          <path
            d={geo.path}
            fill="none"
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={style.dashed ? "5 4" : undefined}
          />
          <circle cx={geo.startX} cy={geo.startY} r={3.5} fill={style.stroke} />
          <circle cx={geo.endX} cy={geo.endY} r={3.5} fill={style.stroke} />
        </g>
      );
    })}
  </svg>
);

const CentralAgentCard = ({
  agent,
  x,
  y,
}: {
  agent: AgentToolCentralAgent;
  x: number;
  y: number;
}) => (
  <div
    data-slot="agent-tool-central-agent"
    style={{ left: x, top: y, width: TOOL_AGENT_WIDTH, height: TOOL_AGENT_HEIGHT }}
    className="box-border absolute flex items-center gap-2.5 rounded-xl border-0 bg-card px-3.5 py-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-info/12 text-info">
      <Bot className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
        <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {agent.model}
        </span>
      </div>
      <p className="m-0 mt-0.5 truncate text-[11px] text-muted-foreground">
        {agent.role}
        {agent.description ? ` · ${agent.description}` : ""}
      </p>
    </div>
  </div>
);

const ToolNodeHeader = ({
  tool,
  filtered,
  labels,
  onToggleFilterTool,
}: {
  tool: AgentToolNode;
  filtered: boolean;
  labels: AgentToolCallsLabels;
  onToggleFilterTool: (toolId: string) => void;
}) => (
  <div className="flex items-start justify-between gap-1.5">
    <button
      type="button"
      aria-pressed={filtered}
      aria-label={labels.filterByToolLabel(tool.name)}
      onClick={() => onToggleFilterTool(tool.id)}
      className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Wrench className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate text-xs font-semibold text-foreground">{tool.name}</span>
    </button>
    <span className={agentToolStatusBadgeVariants({ status: tool.status })}>
      <ToolStatusIcon status={tool.status} />
      {getToolNodeStatusLabel(tool.status, labels)}
    </span>
  </div>
);

const ToolNodeActions = ({
  tool,
  labels,
  onToggleTool,
  onResolveFailure,
}: {
  tool: AgentToolNode;
  labels: AgentToolCallsLabels;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}) => {
  const isPaused = tool.status === "paused";
  return (
    <div className="flex items-center justify-between gap-1.5">
      <button
        type="button"
        data-slot="agent-tool-toggle"
        onClick={() => onToggleTool(tool)}
        className={toolToggleButtonClass}
      >
        {isPaused ? (
          <Play className="size-3" aria-hidden="true" />
        ) : (
          <Pause className="size-3" aria-hidden="true" />
        )}
        {isPaused ? labels.connectToolAction : labels.pauseToolAction}
      </button>
      {tool.status === "failed" && (
        <button
          type="button"
          data-slot="agent-tool-resolve"
          onClick={() => onResolveFailure(tool.id)}
          className={toolResolveButtonClass}
        >
          <Zap className="size-3" aria-hidden="true" />
          {labels.resolveFailureAction}
        </button>
      )}
    </div>
  );
};

interface ToolNodeCardProps {
  tool: AgentToolNode;
  x: number;
  y: number;
  filtered: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onToggleFilterTool: (toolId: string) => void;
  onToggleTool: (tool: AgentToolNode) => void;
  onResolveFailure: (toolId: string) => void;
}

const ToolNodeCard = (props: ToolNodeCardProps) => {
  const { tool, labels, formatValue } = props;
  return (
    <article
      data-slot="agent-tool-node"
      data-tool-id={tool.id}
      data-status={tool.status}
      style={{ left: props.x, top: props.y }}
      className={cn(
        "absolute",
        agentToolNodeCardVariants({ status: tool.status, filtered: props.filtered }),
      )}
    >
      <ToolNodeHeader
        tool={tool}
        filtered={props.filtered}
        labels={labels}
        onToggleFilterTool={props.onToggleFilterTool}
      />
      <div className="min-w-0">
        <p className="m-0 truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {tool.category} ·{" "}
          {labels.toolCallsCountLabel(formatToolNumber(tool.callsCount, formatValue))}
          {tool.avgLatencyMs !== undefined
            ? ` · ${labels.durationLabel(formatToolNumber(tool.avgLatencyMs, formatValue))}`
            : ""}
        </p>
        {tool.status === "failed" && tool.errorMessage && (
          <p className="m-0 mt-1 truncate text-[11px] font-medium text-destructive">
            {tool.errorMessage}
          </p>
        )}
      </div>
      <ToolNodeActions
        tool={tool}
        labels={labels}
        onToggleTool={props.onToggleTool}
        onResolveFailure={props.onResolveFailure}
      />
    </article>
  );
};

const ToolOrgTreePane = (props: ToolOrgTreePaneProps) => {
  const layout = computeToolOrgLayout(props.tools);
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-tool-org-tree"
      className="flex h-[304px] shrink-0 flex-col border-b border-border/60 bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={toolCallsScrollAreaClass}
      >
        <div
          className="relative mx-auto"
          style={{
            width: layout.width,
            height: layout.height,
            backgroundImage: "radial-gradient(circle, var(--ui-border) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          <ToolOrgConnectorsSvg layout={layout} />
          <CentralAgentCard agent={props.agent} x={layout.agentX} y={layout.agentY} />
          {layout.toolPositions.map(({ tool, x, y }) => (
            <ToolNodeCard
              key={tool.id}
              tool={tool}
              x={x}
              y={y}
              filtered={props.filteredToolId === tool.id}
              labels={props.labels}
              formatValue={props.formatValue}
              onToggleFilterTool={props.onToggleFilterTool}
              onToggleTool={props.onToggleTool}
              onResolveFailure={props.onResolveFailure}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
interface ToolCallsLogPaneProps {
  regionLabel: string;
  calls: readonly AgentToolCallLog[];
  selectedCallId: string;
  filteredToolName?: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClearFilter: () => void;
  onSelectCall: (call: AgentToolCallLog) => void;
  onCloseDetail: () => void;
  onRetryTool?: (toolId: string) => void;
}

const ToolCallRowCells = ({
  call,
  selected,
  labels,
  formatValue,
}: {
  call: AgentToolCallLog;
  selected: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <span className="inline-flex items-center text-muted-foreground">
      <ChevronRight className={cn("size-3.5", selected && "text-signal")} aria-hidden="true" />
    </span>
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
      {call.timestamp}
    </span>
    <span className="min-w-0">
      <span className="inline-flex max-w-full items-center truncate rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
        {call.toolName}
      </span>
    </span>
    <span className="truncate font-mono text-[11px] text-muted-foreground">{call.method}</span>
    <span className="inline-flex w-fit items-center rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
      {labels.durationLabel(formatToolNumber(call.durationMs, formatValue))}
    </span>
    <span className="justify-self-end">
      <span className={agentToolCallStatusBadgeVariants({ status: call.status })}>
        {getToolCallStatusLabel(call.status, labels)}
      </span>
    </span>
  </>
);

const ToolCallLogRow = ({
  call,
  selected,
  labels,
  formatValue,
  onSelectCall,
}: {
  call: AgentToolCallLog;
  selected: boolean;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onSelectCall: (call: AgentToolCallLog) => void;
}) => (
  <li className="border-b border-border/50 last:border-b-0">
    <button
      type="button"
      aria-expanded={selected}
      data-slot="agent-tool-call-row"
      data-call-id={call.id}
      data-status={call.status}
      data-selected={selected ? "true" : "false"}
      onClick={() => onSelectCall(call)}
      className={cn(
        "relative box-border grid w-full cursor-pointer appearance-none grid-cols-[18px_72px_minmax(116px,1fr)_minmax(128px,1.3fr)_82px_72px] items-center gap-2 border-0 px-4 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        selected ? "bg-signal/[0.04]" : "bg-card hover:bg-secondary/35",
      )}
    >
      {selected && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-signal"
        />
      )}
      <ToolCallRowCells call={call} selected={selected} labels={labels} formatValue={formatValue} />
    </button>
  </li>
);

const ToolCallsLogHeader = ({
  callsCount,
  filteredToolName,
  labels,
  formatValue,
  onClearFilter,
}: {
  callsCount: number;
  filteredToolName?: string;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClearFilter: () => void;
}) => (
  <>
    <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex items-center gap-2">
        <h2 className="m-0 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
          {labels.logsHeading}
        </h2>
        {filteredToolName && (
          <button type="button" onClick={onClearFilter} className={toolToggleButtonClass}>
            {filteredToolName} · {labels.clearFilterAction}
          </button>
        )}
      </div>
      <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.callsSummary(formatToolNumber(callsCount, formatValue))}
      </span>
    </div>
    <div className="grid shrink-0 grid-cols-[18px_72px_minmax(116px,1fr)_minmax(128px,1.3fr)_82px_72px] items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5 text-[11px] font-medium text-muted-foreground">
      <span aria-hidden="true" />
      <span>{labels.columnTime}</span>
      <span>{labels.columnTool}</span>
      <span>{labels.columnMethod}</span>
      <span>{labels.columnDuration}</span>
      <span className="justify-self-end">{labels.columnStatus}</span>
    </div>
  </>
);

const ToolCallsLogTable = (props: ToolCallsLogPaneProps) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
    <ToolCallsLogHeader
      callsCount={props.calls.length}
      filteredToolName={props.filteredToolName}
      labels={props.labels}
      formatValue={props.formatValue}
      onClearFilter={props.onClearFilter}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={toolCallsScrollAreaClass}
    >
      {props.calls.length === 0 ? (
        <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.logsEmptyHint}
        </p>
      ) : (
        <ol className="m-0 list-none p-0">
          {props.calls.map((call) => (
            <ToolCallLogRow
              key={call.id}
              call={call}
              selected={call.id === props.selectedCallId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectCall={props.onSelectCall}
            />
          ))}
        </ol>
      )}
    </div>
  </div>
);

const ToolCallsLogPane = (props: ToolCallsLogPaneProps) => {
  const selectedCall = props.calls.find((call) => call.id === props.selectedCallId) ?? null;

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-tool-calls-logs"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-card @[820px]:flex-row"
    >
      <ToolCallsLogTable {...props} />
      {selectedCall && (
        <ToolCallDetailDock
          call={selectedCall}
          labels={props.labels}
          formatValue={props.formatValue}
          onClose={props.onCloseDetail}
          onRetryTool={props.onRetryTool}
        />
      )}
    </section>
  );
};
interface ToolCallDetailDockProps {
  call: AgentToolCallLog;
  labels: AgentToolCallsLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
  onRetryTool?: (toolId: string) => void;
}

const ToolCallDetailHeader = ({
  call,
  labels,
  onClose,
  onRetryTool,
}: Pick<ToolCallDetailDockProps, "call" | "labels" | "onClose" | "onRetryTool">) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <span className="truncate font-mono text-xs font-semibold text-foreground">
        {call.method}
      </span>
      <span className={agentToolCallStatusBadgeVariants({ status: call.status })}>
        {getToolCallStatusLabel(call.status, labels)}
      </span>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      {call.status === "failed" && onRetryTool && (
        <button
          type="button"
          data-slot="agent-tool-call-retry"
          onClick={() => onRetryTool(call.toolId)}
          className={toolResolveButtonClass}
        >
          <RotateCw className="size-3" aria-hidden="true" />
          <span>{labels.retry}</span>
        </button>
      )}
      <button
        type="button"
        aria-label="关闭调用详情"
        onClick={onClose}
        className={toolToggleButtonClass}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const ToolCallDetailBody = ({
  call,
  labels,
  formatValue,
}: Pick<ToolCallDetailDockProps, "call" | "labels" | "formatValue">) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${toolCallsScrollAreaClass} flex flex-col divide-y divide-border/50`}
  >
    <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2.5 text-[11px]">
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono font-medium text-foreground">
        {call.toolName}
      </span>
      <span className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {labels.durationLabel(formatToolNumber(call.durationMs, formatValue))}
      </span>
      <span className="ml-auto font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {call.timestamp}
      </span>
    </div>
    <div className="flex flex-col gap-1.5 px-3.5 py-3">
      <span className="text-[11px] font-medium text-muted-foreground">{labels.inputHeading}</span>
      <pre className={toolCallCodeBlockClass}>{formatToolPayload(call.input)}</pre>
    </div>
    <div className="flex flex-col gap-1.5 px-3.5 py-3">
      <span className="text-[11px] font-medium text-muted-foreground">{labels.outputHeading}</span>
      <pre className={toolCallCodeBlockClass}>{formatToolPayload(call.output)}</pre>
    </div>
    {call.errorDetail && (
      <div className="px-3.5 py-3">
        <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive ring-1 ring-inset ring-destructive/25">
          <span className="font-semibold">{labels.errorDetailHeading}：</span>
          <span>{call.errorDetail}</span>
        </div>
      </div>
    )}
  </div>
);

const ToolCallDetailDock = (props: ToolCallDetailDockProps) => (
  <aside
    data-slot="agent-tool-call-detail"
    data-call-id={props.call.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[820px]:w-[348px] @[820px]:shrink-0 @[820px]:border-t-0 @[820px]:border-l @[1024px]:w-[388px]"
  >
    <ToolCallDetailHeader
      call={props.call}
      labels={props.labels}
      onClose={props.onClose}
      onRetryTool={props.onRetryTool}
    />
    <ToolCallDetailBody call={props.call} labels={props.labels} formatValue={props.formatValue} />
  </aside>
);
const EMPTY_TOOL_CALLS_DATA: AgentToolCallsData = {
  title: "",
  agent: { id: "", name: "", role: "", model: "" },
  tools: [],
  calls: [],
};

const applyToolStatusPatches = (
  tools: readonly AgentToolNode[],
  patches: Readonly<Record<string, AgentToolNodeStatus>>,
): readonly AgentToolNode[] =>
  tools.map((tool) => {
    if (!Object.hasOwn(patches, tool.id)) return tool;
    const nextStatus = patches[tool.id]!;
    return {
      ...tool,
      status: nextStatus,
      errorMessage: nextStatus === "failed" ? tool.errorMessage : undefined,
    };
  });

const useAgentToolCallsState = <TSource,>(props: AgentToolCallsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentToolCallsData, TSource>(props);
  const model = adapted ?? EMPTY_TOOL_CALLS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TOOL_CALLS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [statusPatches, setStatusPatches] = useState<Readonly<Record<string, AgentToolNodeStatus>>>(
    {},
  );
  const [filteredToolId, setFilteredToolId] = useState<string>("");
  const [selectedCallId, setSelectedCallId] = useToolCallsControlledState(
    props.selectedCallId,
    props.defaultSelectedCallId ?? "",
  );
  const tools = useMemo(
    () => applyToolStatusPatches(model.tools, statusPatches),
    [model.tools, statusPatches],
  );
  const summary = useMemo(() => computeToolSummary(tools), [tools]);
  const visibleCalls = useMemo(
    () =>
      filteredToolId ? model.calls.filter((call) => call.toolId === filteredToolId) : model.calls,
    [model.calls, filteredToolId],
  );
  const filteredToolName = tools.find((tool) => tool.id === filteredToolId)?.name;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentToolCallsDataEmpty(adapted)),
    tools,
    summary,
    visibleCalls,
    filteredToolId,
    filteredToolName,
    selectedCallId,
    setFilteredToolId,
    setSelectedCallId,
    setStatusPatches,
  };
};

const wrapToolCallsShell = <TSource,>(
  props: AgentToolCallsScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

const createToolCallsHandlers = <TSource,>(
  props: AgentToolCallsScreenProps<TSource>,
  state: ReturnType<typeof useAgentToolCallsState>,
) => ({
  onToggleFilterTool: (toolId: string) =>
    state.setFilteredToolId((prev) => (prev === toolId ? "" : toolId)),
  onClearFilter: () => state.setFilteredToolId(""),
  onToggleTool: (tool: AgentToolNode) => {
    const nextEnabled = tool.status === "paused";
    const nextStatus: AgentToolNodeStatus = nextEnabled ? "connected" : "paused";
    state.setStatusPatches((prev) => ({ ...prev, [tool.id]: nextStatus }));
    props.onToggleTool?.(tool.id, nextEnabled);
  },
  onResolveFailure: (toolId: string) => {
    state.setStatusPatches((prev) => ({ ...prev, [toolId]: "connected" }));
    props.onResolveFailure?.(toolId);
  },
  onSelectCall: (call: AgentToolCallLog) => {
    state.setSelectedCallId(state.selectedCallId === call.id ? "" : call.id);
    props.onSelectCall?.(call);
  },
  onCloseDetail: () => state.setSelectedCallId(""),
});

const ToolCallsWorkspaceContent = ({
  uid,
  state,
  handlers,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useAgentToolCallsState>;
  handlers: ReturnType<typeof createToolCallsHandlers>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <ToolCallsHeaderBar
      title={state.model.title}
      subtitle={state.model.subtitle}
      readyCount={state.summary.readyCount}
      totalTools={state.summary.totalCount}
      failedCount={state.summary.failedCount}
      totalCalls={state.model.calls.length}
      labels={state.labels}
      formatValue={formatValue}
    />
    <ToolOrgTreePane
      regionLabel={`${state.labels.orgTreeRegionLabel} (${uid})`}
      agent={state.model.agent}
      tools={state.tools}
      filteredToolId={state.filteredToolId}
      labels={state.labels}
      formatValue={formatValue}
      onToggleFilterTool={handlers.onToggleFilterTool}
      onToggleTool={handlers.onToggleTool}
      onResolveFailure={handlers.onResolveFailure}
    />
    <ToolCallsLogPane
      regionLabel={`${state.labels.logsRegionLabel} (${uid})`}
      calls={state.visibleCalls}
      selectedCallId={state.selectedCallId}
      filteredToolName={state.filteredToolName}
      labels={state.labels}
      formatValue={formatValue}
      onClearFilter={handlers.onClearFilter}
      onSelectCall={handlers.onSelectCall}
      onCloseDetail={handlers.onCloseDetail}
      onRetryTool={handlers.onResolveFailure}
    />
  </>
);

export const AgentToolCallsScreen = <TSource = AgentToolCallsData,>(
  props: AgentToolCallsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentToolCallsState(props);
  const handlers = createToolCallsHandlers(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentToolCallsProps(props)}
      data-slot="agent-tool-calls-screen"
      className={cn(
        agentToolCallsRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ToolCallsWorkspaceContent
          uid={uid}
          state={state}
          handlers={handlers}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapToolCallsShell(props, content);
};
