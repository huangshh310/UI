// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import {
  ArrowUpRight,
  ChevronRight,
  File,
  FileText,
  FolderOpen,
  ImageIcon,
  Layers,
  Link2,
  Mail,
  MessageSquareText,
  Plus,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const graphStyle = {
  root: "@container/mg relative isolate mx-auto box-border w-full min-w-0 max-w-[760px] font-sans text-[13px] leading-[18px] text-foreground [&_*]:box-border",
  stage:
    "relative flex flex-col gap-3 pt-2 pb-1 @min-[640px]/mg:block @min-[640px]/mg:h-[592px] @min-[640px]/mg:p-0",
  list: "relative m-0 grid min-w-0 list-none gap-2 p-0 pl-7 @min-[640px]/mg:static @min-[640px]/mg:block @min-[640px]/mg:pl-0",
  item: "relative min-w-0 @min-[640px]/mg:absolute @min-[640px]/mg:top-(--mg-y) @min-[640px]/mg:left-(--mg-x) @min-[640px]/mg:w-[27.368421%]",
  card: "relative m-0 flex h-[74px] w-full min-w-0 cursor-pointer appearance-none flex-col justify-center gap-0.5 overflow-hidden rounded-lg border-0 bg-card px-[11px] py-2 text-left font-sans text-[13px] leading-[18px] font-normal text-card-foreground shadow-xs ring-1 ring-border outline-none hover:shadow-sm hover:ring-trail/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[lit=true]:bg-trail/10 data-[lit=true]:ring-trail/60 data-[muted=true]:bg-muted data-[muted=true]:text-muted-foreground data-popup-open:ring-trail motion-safe:transition-[box-shadow,background-color] motion-safe:duration-(--ui-duration-fast)",
  agent:
    "order-first m-0 flex h-[100px] w-full max-w-[264px] min-w-0 cursor-pointer appearance-none flex-col justify-center gap-3 rounded-lg border-0 bg-card px-3.5 text-left font-sans text-[13px] leading-[18px] font-normal text-card-foreground shadow-sm ring-1 ring-border outline-none hover:shadow-md hover:ring-trail/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:ring-trail @min-[640px]/mg:absolute @min-[640px]/mg:top-[246px] @min-[640px]/mg:left-[35.263158%] @min-[640px]/mg:w-[29.473684%]",
  hint: "block min-w-0 truncate text-xs leading-4 text-muted-foreground",
  panel:
    "box-border max-h-(--available-height) w-[280px] max-w-[calc(100vw-24px)] overflow-auto rounded-xl bg-popover p-3 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&_*]:box-border",
};

export const graphCss = `
@container mg (width < 640px) {
 [data-mg-list]::before { content:''; position:absolute; left:16px; top:-12px; bottom:37px; width:1px; background:currentColor; opacity:.5 }
 [data-mg-list]:has(~ [data-mg-list])::before {bottom:-12px}
 [data-mg-item]::before {content:''; position:absolute; right:100%; bottom:50%; width:11px; height:9px; border:solid currentColor; border-width:0 0 1px 1px; border-bottom-left-radius:var(--ui-radius-md, var(--radius)); opacity:.65 }
}
@media (prefers-reduced-motion:no-preference) {
 @keyframes matt-mg-flow{to{stroke-dashoffset:-18}}
 @keyframes matt-mg-pulse{0%{stroke-dashoffset:.3;opacity:0}25%,75%{opacity:1}100%{stroke-dashoffset:-1;opacity:0}}
 @keyframes matt-mg-in{from{opacity:0;translate:0 5px}}
 @keyframes matt-mg-lift{from{translate:0 4px}}
 @keyframes matt-mg-bloom{0%,100%{opacity:0}35%{opacity:1}}
 @keyframes matt-mg-light{50%{opacity:.2}}
 [data-mg-active]{animation:matt-mg-flow calc(3*var(--ui-duration-slow)) linear infinite}
 [data-mg-pulse]{opacity:0;animation:matt-mg-pulse calc(1.6*var(--ui-duration-slow)) linear var(--mg-delay) both}
 [data-mg-glow]{animation:matt-mg-bloom calc(2*var(--ui-duration-slow)) ease-out var(--mg-delay) both}
 [data-mg-item]:has([data-mg-glow]) button {animation:matt-mg-lift var(--ui-duration-slow) var(--ui-ease-out) var(--mg-delay) backwards}
 [data-mg-working] rect{animation:matt-mg-light calc(3*var(--ui-duration-slow)) ease-in-out infinite}
 [data-mg-working] rect:nth-child(odd){animation-delay:calc(-1*var(--ui-duration-slow))}
 [data-mg-working] rect:nth-child(3n){animation-delay:calc(-2*var(--ui-duration-slow))}
 @keyframes matt-mg-status{50%{color:var(--ui-trail-strong,var(--trail-strong))}}
 [data-mg-status]{animation:matt-mg-status calc(5*var(--ui-duration-slow)) ease-in-out infinite}
 [data-slot=memory-graph-panel]{animation:matt-mg-in var(--ui-duration-normal) var(--ui-ease-out)}
}`;
export interface MemoryAgent {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
}

export interface MemoryArtifact {
  name: string;
  kind?: string;
  logo?: ReactNode;
  href?: string;
}

export interface Memory {
  id: string;
  text: string;
  source?: string;
  tag?: string;
  artifact?: MemoryArtifact;
  via?: string;
  replaces?: string;
  outdated?: boolean;
  related?: readonly string[];
  learned?: number;
  uses?: number;
  disabled?: boolean;
}

export interface MemoryTool {
  id: string;
  name: string;
  logo?: ReactNode;
  access?: string;
  scope?: string;
  note?: string;
  used?: number;
  calls?: number;
  disabled?: boolean;
}

/** 组件数据模型：中心智能体、记忆列表与已连接工具 */
export interface MemoryGraphData {
  agent: MemoryAgent;
  memories: readonly Memory[];
  tools: readonly MemoryTool[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface MemoryGraphLabels extends DataStateLabels {
  /** 无数据且未传 title 时的默认标题 */
  title: string;
  /** 有数据且未传 title 时的默认标题 */
  agentTitle: (agentName: string) => string;
  memoryCount: (count: number) => string;
  toolCount: (count: number) => string;
  moreMemories: (count: number) => string;
  moreTools: (count: number) => string;
  memoriesHeading: string;
  toolsHeading: string;
  learning: string;
  usingTools: (names: string) => string;
  recallingCount: (count: number) => string;
  connectedTool: (name: string) => string;
  usingTool: (name: string) => string;
  learnedMemory: (text: string) => string;
  recallingMemory: (text: string) => string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
  disabled: string;
  recalling: string;
  outdated: string;
  using: string;
  active: string;
  addResourceHint: string;
  addResourceTitle: (agentName: string) => string;
  memoryBadge: string;
  relationFromTool: string;
  relationUpdatedTo: string;
  relationReplaces: string;
  relationRelated: string;
  relationSourceTool: string;
  learnedAt: (date: string) => string;
  lastUsedAt: (date: string) => string;
  memoryUses: (count: number) => string;
  toolCalls: (count: number) => string;
  forget: string;
  enableMemory: string;
  allowToolAccess: string;
  moreMemoriesTitle: string;
  moreToolsTitle: string;
  noMoreItems: string;
  entryRemoved: string;
  close: string;
  addFilesLabel: string;
  dropFiles: string;
  or: string;
  chooseFiles: string;
  connect: string;
  connectTools: string;
  allToolsConnected: string;
  noToolsAvailable: string;
}

export interface MemoryGraphBaseProps
  extends
    Omit<ComponentProps<"section">, "onSelect" | "onToggle" | "children" | "title">,
    DataStatusProps {
  /** 正在调用的工具 id 列表 */
  using?: readonly string[];
  /** 正在回忆的记忆 id 列表 */
  recalling?: readonly string[];
  /** 顶部标题，非成功态保持可见 */
  title?: string;
  /** 计算相对时间的基准时间戳（毫秒） */
  now?: number;
  /** 覆盖详情中的绝对日期格式 */
  formatDate?: (ms: number) => string;
  /** 可连接的工具目录，与 onAddTool 配合使用 */
  catalog?: readonly MemoryTool[];
  /** 受控的当前选中记忆 id；传 null 表示未选中记忆 */
  selectedMemoryId?: string | null;
  /** 非受控模式的初始选中记忆 id */
  defaultSelectedMemoryId?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<MemoryGraphLabels>;
  /** 选中或取消选中记忆时触发 */
  onSelect?: (memory: Memory | null) => void;
  /** 切换记忆或工具启用状态时触发 */
  onToggle?: (kind: "memory" | "tool", id: string, enabled: boolean) => void;
  /** 点击遗忘记忆时触发 */
  onForget?: (memory: Memory) => void;
  /** 连接目录工具时触发 */
  onAddTool?: (tool: MemoryTool) => void;
  /** 拖放或选择文件时触发 */
  onAddFiles?: (files: File[]) => void;
}

export type MemoryGraphProps<TSource = MemoryGraphData> = MemoryGraphBaseProps &
  DataSourceProps<MemoryGraphData, TSource>;
interface GraphAgentProps {
  graph: GraphRuntime;
  open: (view: GraphView) => void;
  close: () => void;
}

interface EntryLinkProps {
  entry: Memory | MemoryTool;
  open: GraphAgentProps["open"];
  disabledLabel: string;
  label?: string;
}

function EntryLink({ entry, open, disabledLabel, label }: EntryLinkProps) {
  const memory = "text" in entry;
  return (
    <button
      type="button"
      className={graphPanelStyle.link}
      onClick={() => open({ kind: memory ? "memory" : "tool", id: entry.id })}
    >
      {label && <span className="shrink-0 text-muted-foreground">{label}</span>}
      {!memory && (
        <span aria-hidden="true" className="inline-flex size-3.5 shrink-0 [&_svg]:size-full">
          <ToolMark tool={entry} />
        </span>
      )}
      <span className="line-clamp-2 min-w-0 flex-1">{memory ? entry.text : entry.name}</span>
      {entry.disabled && <span className="shrink-0 text-muted-foreground">{disabledLabel}</span>}
      <ChevronRight
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground rtl:rotate-180"
      />
    </button>
  );
}

function FileDrop({ add, labels }: { add: (files: File[]) => void; labels: MemoryGraphLabels }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  function accept(files: FileList | null) {
    if (files?.length) add(Array.from(files));
  }
  return (
    <>
      <input
        ref={input}
        hidden
        multiple
        type="file"
        aria-label={labels.addFilesLabel}
        onChange={(event) => {
          accept(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        className={graphPanelStyle.drop}
        data-dragging={dragging}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (event.dataTransfer.types.includes("Files")) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          accept(event.dataTransfer.files);
        }}
      >
        <FolderOpen className="me-1 size-4 shrink-0 text-trail-strong" aria-hidden="true" />
        {labels.dropFiles}
        <span className="text-muted-foreground">{labels.or}</span>
        <span className="font-medium text-trail-strong">{labels.chooseFiles}</span>
      </button>
    </>
  );
}

function CatalogTool({
  tool,
  connectLabel,
  connect,
}: {
  tool: MemoryTool;
  connectLabel: string;
  connect: () => void;
}) {
  const access = [tool.access, tool.scope].filter(Boolean).join(" · ");
  return (
    <button type="button" className={graphPanelStyle.connect} onClick={connect}>
      <span className={graphPanelStyle.mark} aria-hidden="true">
        <ToolMark tool={tool} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="sr-only">{connectLabel}</span>
        <span className="block text-[13px] leading-[18px] font-medium">{tool.name}</span>
        {access && <span className="block text-muted-foreground">{access}</span>}
      </span>
      <Plus className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

function ToolCatalog({
  tools,
  catalog,
  labels,
  onAddTool,
}: Required<Pick<GraphRuntime, "tools" | "catalog" | "onAddTool" | "labels">>) {
  const seen = new Set<string>();
  for (const tool of tools) seen.add(tool.id);
  const available = catalog.filter((tool) => {
    if (seen.has(tool.id)) return false;
    seen.add(tool.id);
    return true;
  });
  return (
    <div>
      <div className="mb-1 font-medium text-muted-foreground">{labels.connectTools}</div>
      {available.length === 0 && (
        <span className="text-muted-foreground">
          {catalog.length ? labels.allToolsConnected : labels.noToolsAvailable}
        </span>
      )}
      {available.map((tool) => (
        <CatalogTool
          key={tool.id}
          tool={tool}
          connectLabel={labels.connect}
          connect={() => onAddTool(tool)}
        />
      ))}
    </div>
  );
}

function GraphAdd({ graph, close }: Omit<GraphAgentProps, "open">) {
  const { onAddTool, onAddFiles, catalog, tools, labels } = graph;
  return (
    <>
      {onAddFiles && (
        <FileDrop
          labels={labels}
          add={(files) => {
            onAddFiles(files);
            close();
          }}
        />
      )}
      {onAddTool && catalog && (
        <ToolCatalog
          tools={tools}
          catalog={catalog}
          labels={labels}
          onAddTool={(tool) => {
            onAddTool(tool);
            close();
          }}
        />
      )}
    </>
  );
}

function AgentPanel({ graph, open, close }: GraphAgentProps) {
  const { agent, tools, memories, labels } = graph;
  const canAdd = graph.onAddFiles || (graph.onAddTool && graph.catalog);
  return (
    <>
      <Popover.Title className={graphPanelStyle.title}>
        {canAdd ? labels.addResourceTitle(agent.name) : agent.name}
      </Popover.Title>
      {canAdd ? (
        <GraphAdd graph={graph} close={close} />
      ) : (
        <>
          {agent.subtitle && <div className="text-muted-foreground">{agent.subtitle}</div>}
          <div className="text-muted-foreground">
            {labels.memoryCount(memories.length)} · {labels.toolCount(tools.length)}
          </div>
          <div className="-mx-1">
            {memories.map((entry) => (
              <EntryLink
                key={`memory-${entry.id}`}
                entry={entry}
                disabledLabel={labels.disabled}
                open={open}
              />
            ))}
            {tools.map((entry) => (
              <EntryLink
                key={`tool-${entry.id}`}
                entry={entry}
                disabledLabel={labels.disabled}
                open={open}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
function MemoryLabel({
  node,
  memory,
  labels,
}: {
  node: GraphNode;
  memory: Memory;
  labels: MemoryGraphLabels;
}) {
  const state = node.disabled ? labels.disabled : node.active ? labels.recalling : null;
  return (
    <>
      <span className="flex w-full min-w-0 items-center gap-1 font-medium">
        <span className={cn("truncate", node.outdated && "line-through")}>{memory.text}</span>
        {node.outdated && (
          <span className="shrink-0 text-[11px] font-normal">{labels.outdated}</span>
        )}
        {state && <span className="shrink-0 text-[11px] font-normal">{state}</span>}
      </span>
      {memory.source && <span className={cn(graphStyle.hint, "max-w-full")}>{memory.source}</span>}
      {memory.artifact && (
        <span className="mt-0.5 flex max-w-full items-center gap-1.5 text-xs leading-4 text-muted-foreground">
          <ArtifactMark artifact={memory.artifact} />
          <span className="truncate">{memory.artifact.name}</span>
        </span>
      )}
    </>
  );
}

function ToolLabel({
  node,
  tool,
  now,
  labels,
}: {
  node: GraphNode;
  tool: MemoryTool;
  now?: number;
  labels: MemoryGraphLabels;
}) {
  const status = node.disabled
    ? labels.disabled
    : node.active
      ? labels.using
      : toolTime(tool.used, now, labels);
  const access = [tool.access, tool.scope].filter(Boolean).join(" · ");
  return (
    <>
      <span className="flex w-full min-w-0 items-center gap-1.5">
        <ToolMark tool={tool} />
        <span className="truncate font-medium">{tool.name}</span>
        <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{status}</span>
      </span>
      {access && <span className={cn(graphStyle.hint, "max-w-full")}>{access}</span>}
      {tool.note && <span className={cn(graphStyle.hint, "max-w-full")}>{tool.note}</span>}
    </>
  );
}

function moveBetween(event: KeyboardEvent<HTMLElement>, side: GraphSide | "agent") {
  const direction = event.key;
  if (direction !== "ArrowLeft" && direction !== "ArrowRight") return;
  const next = direction === "ArrowLeft" ? "memory" : "tool";
  if (side === next) return;
  const target = side === "agent" ? next : "agent";
  const stage = event.currentTarget.closest("[data-mg-stage]");
  const button = stage?.querySelector<HTMLElement>(`[data-mg-part="${target}"][tabindex="0"]`);
  if (!button) return;
  event.preventDefault();
  button.focus();
}

function moveOnSide(event: KeyboardEvent<HTMLElement>, side: GraphSide) {
  const buttons = event.currentTarget.closest("ul")?.querySelectorAll<HTMLElement>("button");
  if (!buttons) return;
  const index = Array.prototype.indexOf.call(buttons, event.currentTarget);
  let next: number;
  switch (event.key) {
    case "Home":
      next = 0;
      break;
    case "End":
      next = buttons.length - 1;
      break;
    case "ArrowDown":
      next = Math.min(index + 1, buttons.length - 1);
      break;
    case "ArrowUp":
      next = Math.max(0, index - 1);
      break;
    default:
      return moveBetween(event, side);
  }
  event.preventDefault();
  buttons[next]?.focus();
}

interface ColumnProps {
  prefix: string;
  side: GraphSide;
  nodes: GraphNode[];
  now?: number;
  total: number;
  flash: GraphPulse;
  labels: MemoryGraphLabels;
  inspect: (memory?: Memory) => void;
}

function CardBody({
  node,
  now,
  labels,
}: {
  node: GraphNode;
  now?: number;
  labels: MemoryGraphLabels;
}) {
  if (node.memory) return <MemoryLabel node={node} memory={node.memory} labels={labels} />;
  if (node.tool) return <ToolLabel node={node} tool={node.tool} now={now} labels={labels} />;
  return (
    <span className="flex items-center gap-2 font-medium">
      <Layers size={15} aria-hidden />
      {node.more}
      {node.active && ` · ${labels.active}`}
    </span>
  );
}

function nodeTitle(node: GraphNode) {
  if (node.memory)
    return [node.memory.text, node.memory.source, node.memory.artifact?.name]
      .filter(Boolean)
      .join(" · ");
  if (node.tool)
    return [node.tool.name, node.tool.access, node.tool.scope, node.tool.note]
      .filter(Boolean)
      .join(" · ");
  return node.more;
}

interface ColumnItemProps extends Omit<ColumnProps, "nodes" | "total"> {
  node: GraphNode;
  focusSlot: (slot: number) => void;
  tabStop: boolean;
}

function ColumnItem(props: ColumnItemProps) {
  const { prefix, side, node, now, flash, labels, inspect, focusSlot, tabStop } = props;
  const anchor = `${side}-${node.slot}`;
  const direction = flash.targets.get(anchor);
  return (
    <li
      data-mg-item=""
      style={spotStyle(node, direction === "delayed")}
      className={graphStyle.item}
    >
      <Popover.Trigger
        id={prefix + anchor}
        data-mg-id={anchor}
        data-mg-part={side}
        tabIndex={tabStop ? 0 : -1}
        data-lit={node.active}
        data-muted={node.disabled || node.outdated}
        title={nodeTitle(node)}
        className={graphStyle.card}
        onKeyDown={(event) => moveOnSide(event, side)}
        onFocus={() => {
          focusSlot(node.slot);
          inspect(node.memory);
        }}
        onBlur={() => inspect()}
        onPointerEnter={() => inspect(node.memory)}
        onPointerLeave={() => inspect()}
      >
        <CardBody node={node} now={now} labels={labels} />
        {direction && direction !== "incoming" && (
          <span
            key={flash.version}
            aria-hidden
            data-mg-glow=""
            className={cn(
              "pointer-events-none absolute inset-0 from-trail/25 to-transparent motion-reduce:hidden",
              side === "tool" ? "bg-linear-to-r" : "bg-linear-to-l",
            )}
          />
        )}
      </Popover.Trigger>
    </li>
  );
}

function GraphColumn({ nodes, total, ...props }: ColumnProps) {
  const [slot, setSlot] = useState<number>();
  if (!nodes.length) return null;
  const active = nodes.some((n) => n.slot === slot) ? slot : nodes[0]!.slot;
  const name = props.side === "memory" ? props.labels.memoriesHeading : props.labels.toolsHeading;
  return (
    <ul aria-label={name} data-mg-list={props.side} className={cn(graphStyle.list, "text-trail")}>
      <li aria-hidden className="text-xs text-muted-foreground @min-[640px]/mg:hidden">
        {name}　{total}
      </li>
      {nodes.map((node) => (
        <ColumnItem
          {...props}
          key={node.slot}
          node={node}
          focusSlot={setSlot}
          tabStop={node.slot === active}
        />
      ))}
    </ul>
  );
}

interface AgentCardProps {
  graph: GraphRuntime;
  prefix: string;
  using: Set<string>;
  status?: string;
}

function ConnectedTools({ graph, using }: Pick<AgentCardProps, "graph" | "using">) {
  const tools = graph.tools.slice(0, 6);
  return (
    <span aria-hidden className="flex h-5 w-full items-center gap-1.5">
      {tools.map((tool) => (
        <span
          key={tool.id}
          title={tool.name}
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-md ring-1 ring-border",
            using.has(tool.id) ? "bg-trail/10 ring-trail/40" : "opacity-45",
          )}
        >
          <ToolMark tool={tool} />
        </span>
      ))}
      {graph.tools.length > 6 && (
        <span className="truncate text-xs text-muted-foreground">+{graph.tools.length - 6}</span>
      )}
    </span>
  );
}

function AgentCard({ graph, prefix, using, status }: AgentCardProps) {
  const { agent, labels } = graph;
  const add = Boolean(graph.onAddTool || graph.onAddFiles);
  const hint = status ?? agent.subtitle ?? labels.memoryCount(graph.memories.length);
  return (
    <Popover.Trigger
      id={prefix + "agent"}
      data-mg-id="agent"
      data-mg-part="agent"
      tabIndex={0}
      className={graphStyle.agent}
      title={`${agent.name} · ${hint}`}
      onKeyDown={(event) => moveBetween(event, "agent")}
    >
      <span className="flex w-full min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-card shadow-xs ring-1 ring-border"
        >
          {agent.logo ?? <AgentPixels working={Boolean(status)} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{agent.name}</span>
          <span data-mg-status={status ? "" : undefined} className={graphStyle.hint}>
            {hint}
          </span>
        </span>
        {add && (
          <>
            <Plus aria-hidden size={14} className="shrink-0 text-muted-foreground" />
            <span className="sr-only">{labels.addResourceHint}</span>
          </>
        )}
      </span>
      {graph.tools.length > 0 && <ConnectedTools graph={graph} using={using} />}
    </Popover.Trigger>
  );
}
function ArtifactGlyph({ artifact }: { artifact: MemoryArtifact }) {
  const kind = (artifact.kind ?? artifact.name.split(".").at(-1))?.toLowerCase();
  if (kind === "chat") return <MessageSquareText className="text-trail" />;
  if (kind === "link") return <Link2 className="text-trail-strong" />;
  if (kind === "pdf") return <FileText className="text-destructive" />;
  return fileGlyph(kind ?? "");
}

function fileGlyph(kind: string) {
  if (["email", "mail"].includes(kind)) return <Mail className="text-commit-fix" />;
  if (["xlsx", "xls", "csv"].includes(kind)) return <Table2 className="text-success" />;
  if (["docx", "doc", "txt", "md"].includes(kind))
    return <FileText className="text-trail-strong" />;
  if (["png", "jpg", "jpeg", "webp"].includes(kind)) return <ImageIcon className="text-signal" />;
  return <File />;
}

function ArtifactMark({ artifact }: { artifact: MemoryArtifact }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-full [&_img]:size-full"
    >
      {artifact.logo ?? <ArtifactGlyph artifact={artifact} />}
    </span>
  );
}

function ToolMark({ tool }: { tool: MemoryTool }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-xs font-semibold text-foreground [&_svg]:size-full [&_img]:size-full"
    >
      {tool.logo ?? tool.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}

function AgentPixels({ working }: { working: boolean }) {
  return (
    <svg
      viewBox="0 0 15 15"
      className="size-3.5 fill-trail"
      data-mg-working={working ? "" : undefined}
      aria-hidden
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          x={1 + (i % 3) * 5}
          y={1 + Math.floor(i / 3) * 5}
          width={3}
          height={3}
          rx={0.6}
          key={i}
        />
      ))}
    </svg>
  );
}
type GraphSide = "memory" | "tool";
type GraphView =
  { kind: GraphSide; id: string } | { kind: "more"; side: GraphSide } | { kind: "agent" };

interface GraphNode {
  view: GraphView;
  side: GraphSide;
  slot: number;
  memory?: Memory;
  tool?: MemoryTool;
  more?: string;
  active: boolean;
  disabled: boolean;
  outdated: boolean;
}

/** 已解析数据与文案后的运行时图谱配置 */
interface GraphRuntime
  extends
    MemoryGraphData,
    Pick<
      MemoryGraphBaseProps,
      | "using"
      | "recalling"
      | "title"
      | "now"
      | "formatDate"
      | "catalog"
      | "selectedMemoryId"
      | "defaultSelectedMemoryId"
      | "onSelect"
      | "onToggle"
      | "onForget"
      | "onAddTool"
      | "onAddFiles"
    > {
  labels: MemoryGraphLabels;
}

const DEFAULT_MEMORY_GRAPH_LABELS: MemoryGraphLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "记忆与工具",
  agentTitle: (agentName) => `${agentName}的记忆与工具`,
  memoryCount: (count) => `${count} 条记忆`,
  toolCount: (count) => `${count} 个工具`,
  moreMemories: (count) => `另有 ${count} 条记忆`,
  moreTools: (count) => `另有 ${count} 个工具`,
  memoriesHeading: "记忆",
  toolsHeading: "工具",
  learning: "正在学习新记忆",
  usingTools: (names) => `正在使用${names}`,
  recallingCount: (count) => `正在回忆 ${count} 条记忆`,
  connectedTool: (name) => `已连接${name}`,
  usingTool: (name) => `正在使用${name}`,
  learnedMemory: (text) => `已记住${text}`,
  recallingMemory: (text) => `正在回忆${text}`,
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
  disabled: "已停用",
  recalling: "回忆中",
  outdated: "已过时",
  using: "使用中",
  active: "活动中",
  addResourceHint: "添加文件或工具",
  addResourceTitle: (agentName) => `为${agentName}添加资源`,
  memoryBadge: "记忆",
  relationFromTool: "来自此工具",
  relationUpdatedTo: "更新为",
  relationReplaces: "替代了",
  relationRelated: "关联记忆",
  relationSourceTool: "来源工具",
  learnedAt: (date) => `记录于 ${date}`,
  lastUsedAt: (date) => `上次使用 ${date}`,
  memoryUses: (count) => `使用 ${count} 次`,
  toolCalls: (count) => `调用 ${count} 次`,
  forget: "遗忘",
  enableMemory: "使用这条记忆",
  allowToolAccess: "允许访问",
  moreMemoriesTitle: "更多记忆",
  moreToolsTitle: "更多工具",
  noMoreItems: "暂无更多内容",
  entryRemoved: "该条目已移除",
  close: "关闭",
  addFilesLabel: "添加文件",
  dropFiles: "拖放文件",
  or: "或",
  chooseFiles: "选择文件",
  connect: "连接",
  connectTools: "连接工具",
  allToolsConnected: "目录中的工具均已连接",
  noToolsAvailable: "暂无可连接的工具",
};

function mergeMemoryGraphLabels(custom?: Partial<MemoryGraphLabels>): MemoryGraphLabels {
  return custom ? { ...DEFAULT_MEMORY_GRAPH_LABELS, ...custom } : DEFAULT_MEMORY_GRAPH_LABELS;
}

function isOutdated(memory: Memory, memories: readonly Memory[]) {
  return Boolean(memory.outdated || memories.some((item) => item.replaces === memory.id));
}

function toolTime(used: number | undefined, now: number | undefined, labels: MemoryGraphLabels) {
  if (used === undefined || !Number.isFinite(used) || now === undefined || !Number.isFinite(now))
    return "";
  const minutes = Math.floor((now - used) / 60000);
  if (minutes < 1) return labels.justNow;
  if (minutes < 60) return labels.minutesAgo(minutes);
  if (minutes < 1440) return labels.hoursAgo(Math.floor(minutes / 60));
  return labels.daysAgo(Math.floor(minutes / 1440));
}

function nodeSlot(index: number, total: number) {
  return total > 6 && index >= 5 ? 5 : index;
}

const visualOrder = [4, 2, 0, 1, 3, 5];

function graphNodes(graph: GraphRuntime, side: GraphSide, activeIds: Set<string>) {
  const items = side === "memory" ? graph.memories : graph.tools;
  const nodes: GraphNode[] = [];
  for (const slot of visualOrder) {
    const item = items[slot];
    if (!item) continue;
    const base = { slot, side, active: false, disabled: false, outdated: false };
    if (slot === 5 && items.length > 6) {
      const count = items.length - 5;
      const more =
        side === "memory" ? graph.labels.moreMemories(count) : graph.labels.moreTools(count);
      nodes.push({
        ...base,
        view: { kind: "more", side },
        more,
        active: items.some((entry, i) => i >= 5 && activeIds.has(entry.id)),
      });
      continue;
    }
    const memory = side === "memory" ? graph.memories[slot] : undefined;
    nodes.push({
      ...base,
      view: { kind: side, id: item.id },
      memory,
      tool: side === "tool" ? graph.tools[slot] : undefined,
      active: activeIds.has(item.id),
      disabled: Boolean(item.disabled),
      outdated: memory ? isOutdated(memory, graph.memories) : false,
    });
  }
  return nodes;
}

function graphAnchor(graph: GraphRuntime, view: GraphView) {
  if (view.kind === "agent") return "agent";
  if (view.kind === "more") {
    const items = view.side === "memory" ? graph.memories : graph.tools;
    return items.length > 6 ? `${view.side}-5` : null;
  }
  const items = view.kind === "memory" ? graph.memories : graph.tools;
  const index = items.findIndex((item) => item.id === view.id);
  return index < 0 ? null : `${view.kind}-${nodeSlot(index, items.length)}`;
}

interface Activity {
  memories: Set<string>;
  tools: Set<string>;
  using: Set<string>;
  recalling: Set<string>;
}

interface GraphPulse {
  learning?: boolean;
  targets: Map<string, "incoming" | "delayed" | "outgoing">;
  message: string;
  version: number;
}

function graphActivity(graph: GraphRuntime): Activity {
  const using = new Set(graph.using);
  const recalling = new Set(graph.recalling);
  const memories = new Set<string>();
  const tools = new Set<string>();
  for (const memory of graph.memories) {
    memories.add(memory.id);
    if (memory.disabled) recalling.delete(memory.id);
  }
  for (const tool of graph.tools) {
    tools.add(tool.id);
    if (tool.disabled) using.delete(tool.id);
  }
  for (const id of using) if (!tools.has(id)) using.delete(id);
  for (const id of recalling) if (!memories.has(id)) recalling.delete(id);
  return { memories, tools, using, recalling };
}

function graphPulse(
  graph: GraphRuntime,
  previous: Activity,
  current: Activity,
  version: number,
): GraphPulse {
  const targets: GraphPulse["targets"] = new Map();
  const messages: string[] = [];
  const sources = new Map<string, string>();
  const { labels } = graph;
  graph.tools.forEach((tool, index) => {
    const anchor = `tool-${nodeSlot(index, graph.tools.length)}`;
    if (!tool.disabled) sources.set(tool.id, anchor);
    const connected = !previous.tools.has(tool.id);
    const started = current.using.has(tool.id) && !previous.using.has(tool.id);
    if (connected) messages.push(labels.connectedTool(tool.name));
    if (started) messages.push(labels.usingTool(tool.name));
    if (connected || started) targets.set(anchor, "outgoing");
  });
  let learning = false;
  graph.memories.forEach((memory, index) => {
    const learned = !previous.memories.has(memory.id);
    const recalled = current.recalling.has(memory.id) && !previous.recalling.has(memory.id);
    if (!learned && !recalled) return;
    if (learned) learning = true;
    messages.push(
      learned ? labels.learnedMemory(memory.text) : labels.recallingMemory(memory.text),
    );
    const via = learned && memory.via && sources.get(memory.via);
    if (via) targets.set(via, "incoming");
    targets.set(`memory-${nodeSlot(index, graph.memories.length)}`, via ? "delayed" : "outgoing");
  });
  return { learning, targets, message: messages.join("，"), version };
}

function sameActivity(a: Activity, b: Activity) {
  for (const key of ["memories", "tools", "using", "recalling"] as const) {
    if (a[key].size !== b[key].size) return false;
    for (const id of a[key]) if (!b[key].has(id)) return false;
  }
  return true;
}

function useGraphActivity(graph: GraphRuntime) {
  const activity = graphActivity(graph);
  const [state, setState] = useState<{ activity: Activity; pulse: GraphPulse }>({
    activity,
    pulse: { message: "", version: 0, targets: new Map() },
  });
  if (!sameActivity(state.activity, activity)) {
    setState({
      activity,
      pulse: graphPulse(graph, state.activity, activity, state.pulse.version + 1),
    });
  }
  return state;
}
interface GraphPanelProps extends GraphAgentProps {
  view: GraphView;
}

type GraphEntry = Memory | MemoryTool;
type DetailProps = Omit<GraphPanelProps, "view"> & { entry: GraphEntry };

function artifactUrl(href?: string) {
  if (!href) return;
  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return undefined;
  }
}

function PanelArtifact({ artifact }: { artifact: MemoryArtifact }) {
  const href = artifactUrl(artifact.href);
  const content = (
    <>
      <span
        className="inline-flex size-5 shrink-0 items-center justify-center [&_img]:size-full [&_svg]:size-full"
        aria-hidden="true"
      >
        <ArtifactMark artifact={artifact} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{artifact.name}</span>
        {artifact.kind && (
          <span className="block text-[11px] text-muted-foreground">{artifact.kind}</span>
        )}
      </span>
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={graphPanelStyle.artifact}>
      {content}
      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  ) : (
    <div className={graphPanelStyle.artifact}>{content}</div>
  );
}

function MemoryHeading({ memory, graph }: { memory: Memory; graph: GraphRuntime }) {
  return (
    <>
      <div className="flex min-h-5 flex-wrap items-center gap-1 pe-7 pointer-coarse:min-h-8 pointer-coarse:pe-9">
        <span className={graphPanelStyle.badge}>{memory.tag || graph.labels.memoryBadge}</span>
        {isOutdated(memory, graph.memories) && (
          <span className={cn(graphPanelStyle.badge, "bg-warning/10 text-warning")}>
            {graph.labels.outdated}
          </span>
        )}
      </div>
      <Popover.Title className="m-0 text-[13px] leading-[18px] font-medium whitespace-pre-wrap">
        {memory.text}
      </Popover.Title>
      {memory.artifact && <PanelArtifact artifact={memory.artifact} />}
      {memory.source && <div className="text-muted-foreground">{memory.source}</div>}
    </>
  );
}

function ToolHeading({ tool }: { tool: MemoryTool }) {
  return (
    <>
      <Popover.Title className={graphPanelStyle.title}>
        <span className={graphPanelStyle.mark} aria-hidden="true">
          <ToolMark tool={tool} />
        </span>
        {tool.name}
      </Popover.Title>
      {(tool.access || tool.scope) && (
        <div className="flex flex-wrap gap-1">
          {tool.access && <span className={graphPanelStyle.badge}>{tool.access}</span>}
          {tool.scope && <span className={graphPanelStyle.badge}>{tool.scope}</span>}
        </div>
      )}
      {tool.note && <div className="text-muted-foreground">{tool.note}</div>}
    </>
  );
}

function relationLabel(
  entry: GraphEntry,
  item: Memory,
  labels: MemoryGraphLabels,
  related?: Set<string>,
) {
  if (!("text" in entry)) return item.via === entry.id ? labels.relationFromTool : undefined;
  if (item.id === entry.id) return;
  if (item.replaces === entry.id) return labels.relationUpdatedTo;
  if (entry.replaces === item.id) return labels.relationReplaces;
  if (related?.has(item.id) || item.related?.includes(entry.id)) return labels.relationRelated;
}

function PanelRelations({ entry, graph, open }: Omit<DetailProps, "close">) {
  const { labels } = graph;
  const links = [];
  const memory = "text" in entry;
  const via = memory && entry.via && graph.tools.find((tool) => tool.id === entry.via);
  if (via) {
    links.push(
      <EntryLink
        key="via"
        entry={via}
        label={labels.relationSourceTool}
        disabledLabel={labels.disabled}
        open={open}
      />,
    );
  }
  const related = memory && entry.related ? new Set(entry.related) : undefined;
  for (const item of graph.memories) {
    const label = relationLabel(entry, item, labels, related);
    if (label) {
      links.push(
        <EntryLink
          key={`m-${item.id}`}
          entry={item}
          label={label}
          disabledLabel={labels.disabled}
          open={open}
        />,
      );
    }
  }
  return links.length ? <div className="-mx-1">{links}</div> : null;
}

function entryTime(entry: GraphEntry, graph: GraphRuntime) {
  const memory = "text" in entry;
  const ms = memory ? entry.learned : entry.used;
  if (ms === undefined || !Number.isFinite(ms) || Math.abs(ms) > 8.64e15) return;
  const relative = !memory && toolTime(ms, graph.now, graph.labels);
  const date = relative || graph.formatDate?.(ms) || new Date(ms).toLocaleDateString();
  return memory ? graph.labels.learnedAt(date) : graph.labels.lastUsedAt(date);
}

function entryCount(entry: GraphEntry, labels: MemoryGraphLabels) {
  const memory = "text" in entry;
  const count = memory ? entry.uses : entry.calls;
  if (count === undefined || !Number.isSafeInteger(count) || count < 0) return;
  return memory ? labels.memoryUses(count) : labels.toolCalls(count);
}

function PanelStats({ entry, graph, close }: Omit<DetailProps, "open">) {
  const time = entryTime(entry, graph);
  const count = entryCount(entry, graph.labels);
  const { onForget } = graph;
  const forget =
    "text" in entry && onForget
      ? () => {
          onForget(entry);
          close();
        }
      : undefined;
  if (!time && !count && !forget) return null;
  return (
    <div className={graphPanelStyle.footer}>
      <div className="flex min-w-0 flex-wrap gap-x-2.5 gap-y-0.5">
        {time && <span>{time}</span>}
        {count && <span>{count}</span>}
      </div>
      {forget && (
        <button type="button" className={graphPanelStyle.forget} onClick={forget}>
          <Trash2 aria-hidden="true" className="size-3" />
          {graph.labels.forget}
        </button>
      )}
    </div>
  );
}

function EntryDetail({ entry, graph, open, close }: DetailProps) {
  const memory = "text" in entry;
  const { onToggle, labels } = graph;
  return (
    <>
      {memory ? <MemoryHeading graph={graph} memory={entry} /> : <ToolHeading tool={entry} />}
      <PanelRelations entry={entry} graph={graph} open={open} />
      {onToggle ? (
        <Switch
          size="sm"
          label={memory ? labels.enableMemory : labels.allowToolAccess}
          checked={!entry.disabled}
          onCheckedChange={(value) => onToggle(memory ? "memory" : "tool", entry.id, value)}
          className={graphPanelStyle.toggle}
        />
      ) : (
        entry.disabled && <span className="text-muted-foreground">{labels.disabled}</span>
      )}
      <PanelStats entry={entry} graph={graph} close={close} />
    </>
  );
}

function PanelContent({ graph, view, open, close }: GraphPanelProps) {
  const { labels } = graph;
  if (view.kind === "agent") return <AgentPanel graph={graph} open={open} close={close} />;
  if (view.kind === "more") {
    const memory = view.side === "memory";
    const items = (memory ? graph.memories : graph.tools).slice(5);
    return (
      <>
        <Popover.Title className={graphPanelStyle.title}>
          {memory ? labels.moreMemoriesTitle : labels.moreToolsTitle}
        </Popover.Title>
        <div className="-mx-1">
          {items.map((entry) => (
            <EntryLink key={entry.id} entry={entry} disabledLabel={labels.disabled} open={open} />
          ))}
          {items.length === 0 && (
            <span className="px-1 text-muted-foreground">{labels.noMoreItems}</span>
          )}
        </div>
      </>
    );
  }
  const items = view.kind === "memory" ? graph.memories : graph.tools;
  const entry = items.find((item) => item.id === view.id);
  if (!entry)
    return <Popover.Title className={graphPanelStyle.title}>{labels.entryRemoved}</Popover.Title>;
  return <EntryDetail entry={entry} graph={graph} open={open} close={close} />;
}

function GraphPanel(props: GraphPanelProps) {
  return (
    <div className={graphPanelStyle.body}>
      <button
        type="button"
        aria-label={props.graph.labels.close}
        className={graphPanelStyle.close}
        onClick={props.close}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
      <PanelContent {...props} />
    </div>
  );
}
const panelButton =
  "m-0 flex min-w-0 cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 font-normal text-popover-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring active:bg-muted motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11";

const graphPanelStyle = {
  body: "relative flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]",
  title:
    "m-0 flex min-h-5 min-w-0 items-center gap-1.5 pe-6 text-[13px] leading-5 font-medium pointer-coarse:min-h-8 pointer-coarse:pe-9",
  close: cn(
    panelButton,
    "absolute -end-1 -top-1 size-7 justify-center text-muted-foreground hover:text-foreground pointer-coarse:-end-2 pointer-coarse:-top-2 pointer-coarse:w-11",
  ),
  badge: "max-w-full rounded-sm bg-muted px-1.5 py-px text-[11px] leading-4 text-muted-foreground",
  mark: "inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card shadow-xs ring-1 ring-border [&_img]:size-full [&_svg]:size-3.5",
  artifact:
    "flex min-h-11 min-w-0 items-center gap-2 rounded-md bg-muted px-2 py-1.5 text-popover-foreground no-underline [&:any-link]:hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  link: cn(panelButton, "min-h-7 w-full gap-1.5 px-1 py-1"),
  toggle:
    "flex min-h-7 w-full flex-row-reverse items-center justify-between pointer-coarse:min-h-11 [&_span]:text-xs [&_span]:font-normal [&_[data-slot=switch][data-checked]]:bg-trail motion-reduce:[&_*]:transition-none",
  footer:
    "flex items-center gap-2 border-0 border-t border-solid border-border pt-2 text-muted-foreground tabular-nums",
  forget: cn(
    panelButton,
    "ms-auto min-h-6 shrink-0 gap-1 px-2 ring-1 ring-border hover:text-destructive",
  ),
  drop: cn(
    panelButton,
    "min-h-9 w-full flex-wrap gap-1 border border-dashed border-input/65 px-2.5 py-2 hover:border-trail data-[dragging=true]:border-trail data-[dragging=true]:bg-trail/10 [&>*]:pointer-events-none",
  ),
  connect: cn(panelButton, "min-h-11 w-full gap-2 px-1.5 py-1.5"),
};
const spots = [
  { x: 6, y: 245, port: 285, bend: 241 },
  { x: 6, y: 347, port: 307, bend: 241 },
  { x: 39, y: 149, port: 264, bend: 258 },
  { x: 39, y: 443, port: 328, bend: 258 },
  { x: 139, y: 41, port: 246, bend: 92 },
  { x: 139, y: 551, port: 346, bend: 500 },
];

function wire(slot: number) {
  const { x, y, port, bend } = spots[slot]!;
  const sign = slot % 2 ? 1 : -1;
  if (slot >= 4) {
    return {
      cx: 288,
      cy: port,
      path: `M288 ${port} V${bend + sign * -8} q0 ${sign * 8} -8 ${sign * 8} H251 q-8 0 -8 ${sign * 8} V${y - sign * 37}`,
    };
  }
  const r = Math.min(7, (bend - x - 208) / 2);
  return {
    cx: 268,
    cy: port,
    path: `M268 ${port} H${bend + r} q${-r} 0 ${-r} ${sign * r} V${y - sign * r} q0 ${sign * r} ${-r} ${sign * r} H${x + 208}`,
  };
}

const wires = spots.map((_, i) => wire(i));

function spotStyle(node: GraphNode, delayed: boolean) {
  const { x, y } = spots[node.slot]!;
  const left = node.side === "memory" ? x : 760 - 208 - x;
  const delay = delayed ? "2.8" : "1.2";
  return {
    "--mg-y": `${y - 37}px`,
    "--mg-x": `${left / 7.6}%`,
    "--mg-delay": `calc(${delay} * var(--ui-duration-slow))`,
  } as CSSProperties;
}

function memoriesLinked(a: Memory, b: Memory) {
  return (
    a.replaces === b.id ||
    b.replaces === a.id ||
    a.related?.includes(b.id) ||
    b.related?.includes(a.id)
  );
}

function Relationship({ from, to }: { from: number; to: number }) {
  const a = spots[from]!;
  const b = spots[to]!;
  const sign = a.y < b.y ? 1 : -1;
  const x = Math.max(1, Math.min(a.x, b.x) - 15);
  const r = Math.min(6, a.x - x, b.x - x);
  return (
    <path
      d={`M${a.x} ${a.y} H${x + r} q${-r} 0 ${-r} ${sign * r} V${b.y - sign * r} q0 ${sign * r} ${r} ${sign * r} H${b.x}`}
      strokeDasharray="4 4"
      className="stroke-trail"
    />
  );
}

interface LinesProps {
  nodes: GraphNode[];
  inspect?: Memory;
  pulse: GraphPulse;
  source?: number;
}

function beam(path: string, reverse: boolean, delayed: boolean, version: number) {
  const style = {
    "--mg-delay": delayed ? "calc(var(--ui-duration-slow)*1.6)" : "0s",
    animationDirection: reverse ? "reverse" : "normal",
  } as CSSProperties;
  return (
    <path
      key={version}
      data-mg-pulse=""
      style={style}
      d={path}
      pathLength="1"
      strokeDasharray=".23 1.2"
      strokeWidth={2.5}
      className="stroke-trail motion-reduce:hidden"
    />
  );
}

function lineState(node: GraphNode, inspect?: Memory, source?: number) {
  const muted = node.disabled || node.outdated;
  const link =
    inspect && node.memory && node.slot !== source && memoriesLinked(inspect, node.memory);
  const highlighted = link || (inspect?.via && inspect.via === node.tool?.id);
  return { muted, linked: link ? source : undefined, highlighted };
}

function Connections({ nodes, inspect, pulse, source }: LinesProps) {
  return nodes.map((node) => {
    const { path, cx, cy } = wires[node.slot]!;
    const { muted, linked, highlighted } = lineState(node, inspect, source);
    const anchor = `${node.side}-${node.slot}`;
    const direction = pulse.targets.get(anchor);
    return (
      <g key={anchor}>
        <path
          d={path}
          data-mg-active={node.active ? "" : undefined}
          strokeDasharray={node.active ? "5 4" : undefined}
          className={cn(
            "stroke-trail/50",
            muted && "stroke-input/50",
            (node.active || highlighted) && "stroke-trail",
          )}
        />
        {direction && beam(path, direction === "incoming", direction === "delayed", pulse.version)}
        <circle
          cx={cx}
          cy={cy}
          r={3}
          className={cn("fill-card stroke-trail/65", muted && "stroke-input")}
        />
        {linked !== undefined && <Relationship from={linked} to={node.slot} />}
      </g>
    );
  });
}

interface GraphPathsProps {
  left: GraphNode[];
  right: GraphNode[];
  flash: GraphPulse;
  inspect?: Memory;
}

function GraphPaths({ left, right, flash, inspect }: GraphPathsProps) {
  const source = inspect && left.find((n) => n.memory === inspect)?.slot;
  return (
    <svg
      aria-hidden
      viewBox="0 0 760 592"
      preserveAspectRatio="none"
      fill="none"
      strokeWidth="1.4"
      strokeLinecap="round"
      className="pointer-events-none absolute inset-0 hidden size-full overflow-visible @min-[640px]/mg:block"
    >
      <Connections nodes={left} inspect={inspect} source={source} pulse={flash} />
      <g transform="translate(760 0) scale(-1 1)">
        <Connections nodes={right} inspect={inspect} pulse={flash} />
      </g>
    </svg>
  );
}
function nativeSectionProps<TSource>(props: MemoryGraphProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    using: _using,
    recalling: _recalling,
    title: _title,
    now: _now,
    formatDate: _formatDate,
    catalog: _catalog,
    selectedMemoryId: _selectedMemoryId,
    defaultSelectedMemoryId: _defaultSelectedMemoryId,
    labels: _labels,
    onSelect: _onSelect,
    onToggle: _onToggle,
    onForget: _onForget,
    onAddTool: _onAddTool,
    onAddFiles: _onAddFiles,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveView(
  selectedMemoryId: string | null | undefined,
  innerView: GraphView | null,
): GraphView | null {
  if (selectedMemoryId === undefined) return innerView;
  if (selectedMemoryId !== null) return { kind: "memory", id: selectedMemoryId };
  return innerView?.kind === "memory" ? null : innerView;
}

function notifyControlledSelect(
  next: GraphView | null,
  memories: readonly Memory[],
  currentMemory: Memory | undefined,
  setInnerView: (view: GraphView | null) => void,
  onSelect: GraphRuntime["onSelect"],
) {
  if (next?.kind === "memory") {
    setInnerView(null);
    const target = memories.find((item) => item.id === next.id) ?? null;
    if (target?.id !== currentMemory?.id) onSelect?.(target);
    return;
  }
  setInnerView(next);
  if (currentMemory) onSelect?.(null);
}

function useSelection(graph: GraphRuntime) {
  const isControlled = graph.selectedMemoryId !== undefined;
  const [innerView, setInnerView] = useState<GraphView | null>(() =>
    graph.defaultSelectedMemoryId ? { kind: "memory", id: graph.defaultSelectedMemoryId } : null,
  );
  const view = resolveView(graph.selectedMemoryId, innerView);
  const anchor = view && graphAnchor(graph, view);
  const memory =
    view?.kind === "memory" ? graph.memories.find((item) => item.id === view.id) : undefined;
  if (!isControlled && view && !anchor) setInnerView(null);
  const { onSelect } = graph;
  const previous = useRef<string | undefined>(memory?.id);

  useEffect(() => {
    if (isControlled || previous.current === memory?.id) return;
    previous.current = memory?.id;
    onSelect?.(memory ?? null);
  }, [isControlled, memory, onSelect]);

  const select = (next: GraphView | null) => {
    if (!isControlled) setInnerView(next);
    else notifyControlledSelect(next, graph.memories, memory, setInnerView, onSelect);
  };

  return { view, anchor, memory, select };
}

function useAgentStatus(
  graph: GraphRuntime,
  using: Set<string>,
  recalling: Set<string>,
  pulse: GraphPulse,
) {
  const [finished, setFinished] = useState(0);
  const learning = pulse.learning && pulse.version !== finished;
  useEffect(() => {
    if (!learning) return;
    const timer = setTimeout(() => setFinished(pulse.version), 1800);
    return () => clearTimeout(timer);
  }, [learning, pulse.version]);
  if (learning) return graph.labels.learning;
  if (using.size) {
    const names = graph.tools
      .filter((t) => using.has(t.id))
      .map((t) => t.name)
      .join("、");
    return graph.labels.usingTools(names);
  }
  if (recalling.size) return graph.labels.recallingCount(recalling.size);
  return undefined;
}

interface GraphScene {
  prefix: string;
  graph: GraphRuntime;
  left: GraphNode[];
  right: GraphNode[];
  selected?: Memory;
  flash: GraphPulse;
  status?: string;
  using: Set<string>;
}

function GraphStage({ prefix, graph, left, right, selected, flash, status, using }: GraphScene) {
  const [hover, inspect] = useState<Memory>();
  const common = { prefix, now: graph.now, flash, labels: graph.labels, inspect };
  return (
    <div data-mg-stage="" className={graphStyle.stage}>
      <GraphColumn {...common} nodes={left} side="memory" total={graph.memories.length} />
      <AgentCard prefix={prefix} graph={graph} status={status} using={using} />
      <GraphColumn {...common} nodes={right} side="tool" total={graph.tools.length} />
      <GraphPaths left={left} right={right} flash={flash} inspect={selected ?? hover} />
    </div>
  );
}

function GraphSurface({ graph }: { graph: GraphRuntime }) {
  const prefix = useId();
  const { activity, pulse } = useGraphActivity(graph);
  const status = useAgentStatus(graph, activity.using, activity.recalling, pulse);
  const left = graphNodes(graph, "memory", activity.recalling);
  const right = graphNodes(graph, "tool", activity.using);
  const { view, anchor, memory, select } = useSelection(graph);
  const resolve = (id?: string | null) => {
    if (id === "agent") return { kind: "agent" } as const;
    return [...left, ...right].find((n) => `${n.side}-${n.slot}` === id)?.view ?? null;
  };
  return (
    <Popover.Root
      open={Boolean(anchor)}
      triggerId={anchor && prefix + anchor}
      onOpenChange={(next, details) =>
        select(next ? resolve(details.trigger?.getAttribute("data-mg-id")) : null)
      }
    >
      <GraphStage
        prefix={prefix}
        graph={graph}
        selected={memory}
        left={left}
        right={right}
        flash={pulse}
        status={status}
        using={activity.using}
      />
      <output className="sr-only">{pulse.message}</output>
      {view && anchor && (
        <Popover.Portal>
          <Popover.Positioner sideOffset={6} collisionPadding={10} className="z-(--ui-z-popover)">
            <Popover.Popup
              className={graphStyle.panel}
              data-slot="memory-graph-panel"
              initialFocus={true}
            >
              <GraphPanel graph={graph} view={view} open={select} close={() => select(null)} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      )}
    </Popover.Root>
  );
}

function useLiveNow(now: number | undefined) {
  const [clock, setClock] = useState(now);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setClock(Date.now());
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? clock;
}

function buildGraphRuntime<TSource>(
  input: MemoryGraphProps<TSource>,
  adapted: MemoryGraphData | undefined,
  liveNow: number | undefined,
  labels: GraphRuntime["labels"],
): GraphRuntime | undefined {
  if (!adapted) return undefined;
  return {
    ...adapted,
    using: input.using,
    recalling: input.recalling,
    title: input.title,
    now: liveNow,
    formatDate: input.formatDate,
    catalog: input.catalog,
    selectedMemoryId: input.selectedMemoryId,
    defaultSelectedMemoryId: input.defaultSelectedMemoryId,
    onSelect: input.onSelect,
    onToggle: input.onToggle,
    onForget: input.onForget,
    onAddTool: input.onAddTool,
    onAddFiles: input.onAddFiles,
    labels,
  };
}

export function MemoryGraph<TSource = MemoryGraphData>(input: MemoryGraphProps<TSource>) {
  const instance = useId();
  const adapted = useAdaptedData(input);
  const status = resolveDataStatus(input.status, adapted === undefined);
  const labels = useMemo(() => mergeMemoryGraphLabels(input.labels), [input.labels]);
  const liveNow = useLiveNow(input.now);
  const heading = input.title ?? (adapted ? labels.agentTitle(adapted.agent.name) : labels.title);
  const runtime = buildGraphRuntime(input, adapted, liveNow, labels);

  return (
    <section
      aria-label={`${heading} ${instance}`}
      aria-busy={status === "loading" || undefined}
      {...nativeSectionProps(input)}
      data-slot="memory-graph"
      data-status={status}
      className={cn(graphStyle.root, input.className)}
    >
      <style>{graphCss}</style>
      <div className="flex min-h-8 flex-wrap items-start justify-between gap-x-3 gap-y-1 pb-3">
        <span className="min-w-0 truncate font-medium" title={heading}>
          {heading}
        </span>
        {status === "success" && adapted && (
          <span className="flex gap-3 text-xs leading-[18px] text-muted-foreground">
            <span>{labels.memoryCount(adapted.memories.length)}</span>
            <span>{labels.toolCount(adapted.tools.length)}</span>
          </span>
        )}
      </div>
      <DataState
        status={status}
        error={input.error}
        onRetry={input.onRetry}
        loadingState={input.loadingState}
        emptyState={input.emptyState}
        errorState={input.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {runtime && <GraphSurface key={runtime.agent.id} graph={runtime} />}
      </DataState>
    </section>
  );
}
