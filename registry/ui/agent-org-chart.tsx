// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentOrgChart：人类负责人与 AI 智能体的汇报关系组织架构图。节点与升级请求由使用者提供
 * （data，可经 adapter 转换），组件负责渲染树 / 列表视图、详情卡、审批与回复回调、加载 / 空 / 错误状态；
 * 详情节点支持受控与非受控。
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
import { ArrowRight, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  createContext,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const orgStates = {
  root: "relative @container flex w-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 text-card-foreground shadow-sm",
  header: "flex flex-wrap items-center justify-between gap-2",
  cardShell:
    "group relative flex w-full flex-col rounded-[14px] p-[2px] text-left outline-none transition-opacity duration-(--ui-duration-normal) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
  cardNormal: "bg-muted/55 ring-1 ring-border/75 hover:ring-border",
  cardEscalated: "bg-warning/15 ring-1 ring-warning/40 hover:ring-warning/65",
  cardBody:
    "flex items-center gap-2.5 rounded-[12px] bg-card px-2.5 py-2 shadow-xs ring-1 ring-border/60",
  cardFooter: "flex h-7 items-center justify-between gap-2 px-2.5 text-[11px]",
  toolTile:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-card shadow-2xs ring-1 ring-border/70 [&_svg]:size-3",
  waitPill:
    "inline-flex items-center rounded-md bg-warning/15 px-1.5 py-0.5 text-[11px] font-medium text-warning",
  dialog:
    "m-0 w-[280px] max-w-full rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none",
  iconBtn:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
} as const;

export const DEFAULT_AGENT_ORG_CHART_LABELS: AgentOrgChartLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无组织成员",
  waitingCount: (count) => `${count} 项待确认`,
  summary: (people, working, agents) => `${people} 人 · ${working}/${agents} 运行中`,
  escalationAnnounce: (from, to, label) =>
    `${from} 向 ${to} 发起升级请求${label ? `：${label}` : ""}`,
  requestConfirm: (from) => `${from} 请求确认`,
  managesPeople: (count) => `管理 ${count} 位成员`,
  ownsAgents: (count) => `负责 ${count} 个智能体`,
  independent: "独立成员",
  defaultRole: "团队成员",
  defaultModel: "智能体",
  toolsSummary: (names) => `工具：${names}`,
  pendingSummary: (items) => `待确认：${items}`,
  statusWorking: "工作中",
  statusWaiting: "待确认",
  statusIdle: "空闲",
  reportsTo: "汇报给",
  owner: "负责人",
  currentTask: "当前",
  subAgents: (count) => `${count} 个子智能体`,
  toolsTitle: "使用工具",
  reply: "回复",
  approve: "批准",
  closeDetail: "关闭详情",
};
export type OrgNodeKind = "person" | "agent";
export type OrgAgentStatus = "working" | "waiting" | "idle";

export interface OrgTool {
  name: string;
  logo?: ReactNode;
}

export interface OrgNode {
  id: string;
  kind: OrgNodeKind;
  name: string;
  parent?: string;
  role?: string;
  avatar?: string;
  model?: string;
  logo?: ReactNode;
  tools?: OrgTool[];
  status?: OrgAgentStatus;
  task?: string;
  color?: string;
}

export interface OrgEscalation {
  id: string;
  from: string;
  to?: string;
  label?: string;
}

/** 组件数据模型：组织节点与升级请求 */
export interface AgentOrgChartData {
  nodes: OrgNode[];
  escalations?: OrgEscalation[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentOrgChartLabels extends DataStateLabels {
  waitingCount: (count: number) => string;
  summary: (people: number, working: number, agents: number) => string;
  escalationAnnounce: (from: string, to: string, label?: string) => string;
  requestConfirm: (from: string) => string;
  managesPeople: (count: number) => string;
  ownsAgents: (count: number) => string;
  independent: string;
  defaultRole: string;
  defaultModel: string;
  toolsSummary: (names: string) => string;
  pendingSummary: (items: string) => string;
  statusWorking: string;
  statusWaiting: string;
  statusIdle: string;
  reportsTo: string;
  owner: string;
  currentTask: string;
  subAgents: (count: number) => string;
  toolsTitle: string;
  reply: string;
  approve: string;
  closeDetail: string;
}

export interface AgentOrgChartBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题，同时作为区域与树的可访问名称 */
  title?: ReactNode;
  /** 受控的详情节点 id；null 表示关闭 */
  selectedId?: string | null;
  /** 非受控的初始详情节点 id */
  defaultSelectedId?: string | null;
  /** 打开或关闭节点详情时触发，关闭时为 null */
  onSelectedIdChange?: (id: string | null) => void;
  /** 提供时升级请求渲染「批准」按钮 */
  onApprove?: (escalation: OrgEscalation) => void;
  /** 提供时升级请求渲染「回复」按钮 */
  onReply?: (escalation: OrgEscalation) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentOrgChartLabels>;
}

export type AgentOrgChartProps<TSource = AgentOrgChartData> = AgentOrgChartBaseProps &
  DataSourceProps<AgentOrgChartData, TSource>;
function pixelBits(seed: string): boolean[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits: boolean[] = [];
  for (let row = 0; row < 3; row += 1) {
    const left = ((h >>> (row * 3)) & 1) === 1;
    const mid = ((h >>> (row * 3 + 1)) & 1) === 1 || row === 1;
    bits.push(left, mid, left);
  }
  if (!bits.some(Boolean)) bits[4] = true;
  return bits;
}

function OrgPixelMark({ seed, color, size = 14 }: { seed: string; color: string; size?: number }) {
  const bits = pixelBits(seed);
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 15 15" className="shrink-0">
      {bits.map((on, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 0.75}
          y={Math.floor(i / 3) * 5 + 0.75}
          width="3.5"
          height="3.5"
          rx="0.7"
          fill={color}
          opacity={on ? 1 : 0.22}
        />
      ))}
    </svg>
  );
}

function safeAvatarUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (
    trimmed.startsWith("data:image/svg+xml") ||
    trimmed.startsWith("data:image/png") ||
    trimmed.startsWith("data:image/webp")
  ) {
    return trimmed;
  }
  return undefined;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}

function OrgAvatar({
  node,
  size = "md",
  alert = false,
  className,
}: {
  node: OrgNode;
  size?: "xs" | "sm" | "md";
  alert?: boolean;
  className?: string;
}) {
  const src = safeAvatarUrl(node.avatar);
  const dim =
    size === "xs" ? "size-4 text-[8px]" : size === "sm" ? "size-5 text-[9px]" : "size-8 text-xs";
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {src ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className={cn(dim, "rounded-full object-cover ring-1 ring-border/70")}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            dim,
            "inline-flex items-center justify-center rounded-full bg-muted font-semibold text-foreground ring-1 ring-border/70",
          )}
        >
          {initialsOf(node.name)}
        </span>
      )}
      {alert ? (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}

function OrgAgentTile({
  seed,
  color,
  size = "md",
  alert = false,
}: {
  seed: string;
  color: string;
  size?: "xs" | "sm" | "md";
  alert?: boolean;
}) {
  const box =
    size === "xs"
      ? "size-4 rounded-[4px]"
      : size === "sm"
        ? "size-5 rounded-md"
        : "size-8 rounded-lg";
  const px = size === "xs" ? 10 : size === "sm" ? 12 : 16;
  return (
    <span
      className={cn(
        box,
        "relative inline-flex shrink-0 items-center justify-center ring-1 ring-border/50",
      )}
      style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, var(--ui-card))` }}
    >
      <OrgPixelMark seed={seed} color={color} size={px} />
      {alert ? (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}
interface OrgCardProps {
  meta: OrgMeta;
  colors: Map<string, string>;
  activeId: string;
  selected: boolean;
  dimmed: boolean;
  onFocusNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  onOpen: (id: string) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function EscalationStrip({ meta, colors }: { meta: OrgMeta; colors: Map<string, string> }) {
  const labels = useOrgLabels();
  const first = meta.escalations[0]!;
  const color = colors.get(first.from.id) ?? "var(--ui-warning)";
  const label =
    meta.escalations.length === 1
      ? labels.requestConfirm(first.from.name)
      : labels.waitingCount(meta.escalations.length);
  return (
    <span className={cn(orgStates.cardFooter, "font-medium text-warning")}>
      <span className="flex min-w-0 items-center gap-1.5">
        <OrgAgentTile seed={first.from.id} color={color} size="xs" />
        <span className="truncate">{label}</span>
      </span>
      <ArrowRight aria-hidden="true" className="size-3 shrink-0" />
    </span>
  );
}

function PersonFooter({ meta, colors }: { meta: OrgMeta; colors: Map<string, string> }) {
  const labels = useOrgLabels();
  if (meta.escalations.length > 0) return <EscalationStrip meta={meta} colors={colors} />;
  if (meta.directPeople.length > 0) {
    return (
      <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
        <span className="flex items-center -space-x-1">
          {meta.directPeople.slice(0, 3).map((p) => (
            <OrgAvatar key={p.id} node={p} size="xs" className="rounded-full ring-1 ring-card" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {labels.managesPeople(meta.directPeople.length)}
        </span>
      </span>
    );
  }
  if (meta.ownedAgents.length > 0) {
    return (
      <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
        <span className="flex items-center gap-0.5">
          {meta.ownedAgents.slice(0, 3).map((a) => (
            <OrgAgentTile
              key={a.id}
              seed={a.id}
              color={colors.get(a.id) ?? "var(--ui-palette-blue)"}
              size="xs"
            />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {labels.ownsAgents(meta.ownedAgents.length)}
        </span>
      </span>
    );
  }
  return (
    <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
      <span className="truncate">{labels.independent}</span>
    </span>
  );
}

function AgentFooter({ meta }: { meta: OrgMeta }) {
  const labels = useOrgLabels();
  const tools = meta.node.tools ?? [];
  const extra = Math.max(0, tools.length - 3);
  const status = meta.effectiveStatus ?? "working";
  return (
    <span className={orgStates.cardFooter}>
      <span className="flex min-w-0 items-center gap-1">
        {tools.length > 0 ? (
          <span className="flex items-center -space-x-1">
            {tools.slice(0, 3).map((t) => (
              <span key={t.name} aria-hidden="true" className={orgStates.toolTile} title={t.name}>
                {t.logo ?? <span className="text-[9px] font-semibold">{t.name.slice(0, 1)}</span>}
              </span>
            ))}
          </span>
        ) : null}
        {extra > 0 ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">+{extra}</span>
        ) : null}
      </span>
      {status === "waiting" ? (
        <span className={orgStates.waitPill}>{orgStatusLabel(status, labels)}</span>
      ) : (
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {orgStatusLabel(status, labels)}
        </span>
      )}
    </span>
  );
}

function CardBody({ meta, color }: { meta: OrgMeta; color: string }) {
  const labels = useOrgLabels();
  const { node } = meta;
  const isPerson = node.kind === "person";
  return (
    <span className={orgStates.cardBody}>
      {isPerson ? (
        <OrgAvatar node={node} size="md" alert={meta.escalations.length > 0} />
      ) : (
        <OrgAgentTile
          seed={node.id}
          color={color}
          size="md"
          alert={meta.effectiveStatus === "waiting"}
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] font-semibold text-foreground">{node.name}</span>
        {isPerson ? (
          <span className="truncate text-[11px] text-muted-foreground">
            {node.role ?? labels.defaultRole}
          </span>
        ) : (
          <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
            {node.logo ? (
              <span
                aria-hidden="true"
                className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
              >
                {node.logo}
              </span>
            ) : null}
            <span className="truncate">{node.model ?? labels.defaultModel}</span>
          </span>
        )}
      </span>
    </span>
  );
}

function cardExtraSr(meta: OrgMeta, labels: AgentOrgChartLabels): string {
  const parts: string[] = [];
  if (meta.node.tools?.length) {
    parts.push(labels.toolsSummary(meta.node.tools.map((t) => t.name).join("、")));
  }
  if (meta.escalations.length) {
    parts.push(
      labels.pendingSummary(
        meta.escalations.map((e) => e.escalation.label ?? e.from.name).join("；"),
      ),
    );
  }
  return parts.join("，");
}

function OrgCard(props: OrgCardProps) {
  const { meta, colors, activeId, selected, dimmed } = props;
  const { node } = meta;
  const labels = useOrgLabels();
  const color = colors.get(node.id) ?? "var(--ui-palette-blue)";
  const extra = cardExtraSr(meta, labels);

  return (
    <button
      type="button"
      role="treeitem"
      data-org-node={node.id}
      aria-level={meta.depth + 1}
      aria-posinset={meta.posInSet}
      aria-setsize={meta.setSize}
      aria-expanded={selected}
      tabIndex={activeId === node.id ? 0 : -1}
      onFocus={() => props.onFocusNode(node.id)}
      onMouseEnter={() => props.onHoverNode(node.id)}
      onMouseLeave={() => props.onHoverNode(null)}
      onClick={() => props.onOpen(node.id)}
      onKeyDown={(e) => props.onKeyMove(node.id, e)}
      className={cn(
        orgStates.cardShell,
        meta.escalations.length > 0 ? orgStates.cardEscalated : orgStates.cardNormal,
        dimmed && "saturate-50 ring-border/40 bg-muted/25",
      )}
    >
      <CardBody meta={meta} color={color} />
      {node.kind === "person" ? (
        <PersonFooter meta={meta} colors={colors} />
      ) : (
        <AgentFooter meta={meta} />
      )}
      {extra ? <span className="sr-only">，{extra}</span> : null}
    </button>
  );
}
/** 各部件共享的已合并文案 */
const OrgLabelsContext = createContext<AgentOrgChartLabels>(DEFAULT_AGENT_ORG_CHART_LABELS);

const useOrgLabels = () => useContext(OrgLabelsContext);

function orgStatusLabel(status: OrgAgentStatus | undefined, labels: AgentOrgChartLabels): string {
  if (status === "waiting") return labels.statusWaiting;
  if (status === "idle") return labels.statusIdle;
  return labels.statusWorking;
}
interface OrgDetailProps {
  /** 根节点元素：用于定位详情卡与判断外部点击 */
  host: HTMLElement | null;
  meta: OrgMeta;
  model: OrgModel;
  colors: Map<string, string>;
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  onClose: (restoreFocus?: boolean) => void;
}

/** 把详情卡定位到节点卡片上方或下方；直接写 DOM 样式，避免定位引发额外渲染 */
function placeDetail(wrapper: HTMLElement, host: HTMLElement, trigger: Element) {
  const box = host.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const maxWidth = Math.max(0, Math.floor(box.width - 16));
  wrapper.style.maxWidth = `${maxWidth}px`;
  const half = Math.min((wrapper.offsetWidth || 280) / 2 + 6, box.width / 2);
  const rawX = rect.left - box.left + rect.width / 2;
  const x =
    box.width <= half * 2 ? box.width / 2 : Math.max(half, Math.min(box.width - half, rawX));
  const belowY = rect.bottom - box.top + 8;
  const above = belowY + 240 > box.height && rect.top - box.top > 200;
  wrapper.style.left = `${x}px`;
  wrapper.style.top = `${above ? rect.top - box.top - 8 : belowY}px`;
  wrapper.style.transform = above ? "translate(-50%, -100%)" : "translateX(-50%)";
}

function useOrgDetailPosition(
  wrapperRef: RefObject<HTMLDivElement | null>,
  { host, meta }: Pick<OrgDetailProps, "host" | "meta">,
) {
  const nodeId = meta.node.id;
  useLayoutEffect(() => {
    if (!host) return;
    const sync = () => {
      const trigger = host.querySelector(orgNodeSelector(nodeId));
      if (wrapperRef.current && trigger) placeDetail(wrapperRef.current, host, trigger);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(host);
    return () => ro.disconnect();
  }, [wrapperRef, host, nodeId]);
}

function useOrgDialogFocus(
  panelRef: RefObject<HTMLDialogElement | null>,
  host: HTMLElement | null,
  onClose: (restoreFocus?: boolean) => void,
) {
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  // 只在打开时聚焦一次；关闭回调经 ref 读取，避免父组件重渲染时反复抢占焦点
  useEffect(() => {
    const target =
      panelRef.current?.querySelector<HTMLButtonElement>("[data-org-approve]") ?? panelRef.current;
    target?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeRef.current(true);
    };
    const onPointer = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node || panelRef.current?.contains(node)) return;
      if (host?.contains(node) && (node as HTMLElement).closest?.("[data-org-node]")) return;
      closeRef.current(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelRef, host]);
}

function PersonDetailBody(
  props: Pick<OrgDetailProps, "meta" | "model" | "colors" | "onApprove" | "onReply">,
) {
  const { meta, model, colors, onApprove, onReply } = props;
  const labels = useOrgLabels();
  const parent = meta.parentId ? model.byId.get(meta.parentId)?.node : undefined;
  return (
    <div className="flex flex-col gap-3">
      {meta.escalations.map((item) => (
        <EscalationBox
          key={item.escalation.id}
          item={item}
          color={colors.get(item.from.id) ?? "var(--ui-warning)"}
          onApprove={onApprove}
          onReply={onReply}
        />
      ))}
      {parent ? (
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
          <span className="text-muted-foreground">{labels.reportsTo}</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={parent} size="xs" />
            <span>{parent.name}</span>
          </span>
        </div>
      ) : null}
      <AgentSubList
        title={labels.ownsAgents(meta.ownedAgents.length)}
        ids={meta.ownedAgents.map((a) => a.id)}
        model={model}
        colors={colors}
      />
    </div>
  );
}

function AgentDetailBody({
  meta,
  model,
  colors,
}: Pick<OrgDetailProps, "meta" | "model" | "colors">) {
  const labels = useOrgLabels();
  const subIds = meta.children.filter((id) => model.byId.get(id)?.node.kind === "agent");
  return (
    <div className="flex flex-col gap-3">
      {meta.owner ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">{labels.owner}</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={meta.owner} size="xs" />
            <span>{meta.owner.name}</span>
          </span>
        </div>
      ) : null}
      {meta.node.task ? (
        <div className="flex items-start justify-between gap-3 text-xs">
          <span className="shrink-0 text-muted-foreground">{labels.currentTask}</span>
          <span className="text-right leading-snug text-foreground">{meta.node.task}</span>
        </div>
      ) : null}
      <AgentToolsGrid tools={meta.node.tools ?? []} />
      <AgentSubList
        title={labels.subAgents(subIds.length)}
        ids={subIds}
        model={model}
        colors={colors}
      />
    </div>
  );
}

function DetailSubtitle({ meta }: { meta: OrgMeta }) {
  const labels = useOrgLabels();
  const { node } = meta;
  if (node.kind === "person") {
    return (
      <span className="truncate text-xs text-muted-foreground">
        {node.role ?? labels.defaultRole}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground">
      {node.logo ? (
        <span
          aria-hidden="true"
          className="inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3"
        >
          {node.logo}
        </span>
      ) : null}
      <span className="truncate">{node.model ?? labels.defaultModel}</span>
    </span>
  );
}

function DetailHeader({
  meta,
  color,
  titleId,
  onClose,
}: {
  meta: OrgMeta;
  color: string;
  titleId: string;
  onClose: () => void;
}) {
  const labels = useOrgLabels();
  const st = meta.effectiveStatus;
  const stCls =
    st === "waiting"
      ? orgStates.waitPill
      : "rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground";
  return (
    <div className="mb-3 flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        {meta.node.kind === "person" ? (
          <OrgAvatar node={meta.node} size="md" alert={meta.escalations.length > 0} />
        ) : (
          <OrgAgentTile seed={meta.node.id} color={color} size="md" alert={st === "waiting"} />
        )}
        <div className="flex min-w-0 flex-col">
          <h3 id={titleId} className="truncate text-sm font-semibold text-foreground">
            {meta.node.name}
          </h3>
          <DetailSubtitle meta={meta} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {st ? <span className={stCls}>{orgStatusLabel(st, labels)}</span> : null}
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className={orgStates.iconBtn}
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function OrgDetail(props: OrgDetailProps) {
  const { meta, model, colors, onClose } = props;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reduced = useReducedMotion();
  useOrgDetailPosition(wrapperRef, props);
  useOrgDialogFocus(panelRef, props.host, onClose);
  const color = colors.get(meta.node.id) ?? "var(--ui-palette-blue)";

  return (
    <div ref={wrapperRef} data-slot="agent-org-chart-detail" className="absolute z-30">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.14 }}
      >
        <dialog
          ref={panelRef}
          open
          aria-labelledby={titleId}
          tabIndex={-1}
          className={orgStates.dialog}
        >
          <DetailHeader meta={meta} color={color} titleId={titleId} onClose={() => onClose(true)} />
          {meta.node.kind === "person" ? (
            <PersonDetailBody
              meta={meta}
              model={model}
              colors={colors}
              onApprove={props.onApprove}
              onReply={props.onReply}
            />
          ) : (
            <AgentDetailBody meta={meta} model={model} colors={colors} />
          )}
        </dialog>
      </motion.div>
    </div>
  );
}
interface EdgeGeom {
  key: string;
  parentId: string;
  childId: string;
  d: string;
  reverseD: string;
}

interface PortGeom {
  id: string;
  x: number;
  y: number;
  escalated: boolean;
  dimmed: boolean;
}

interface MeasureResult {
  width: number;
  height: number;
  edges: EdgeGeom[];
  ports: PortGeom[];
}

function treePath(px: number, py: number, cx: number, cy: number) {
  const midY = py + Math.round((cy - py) * 0.5);
  const dx = cx - px;
  if (Math.abs(dx) < 2) {
    return { d: `M ${px} ${py} V ${cy}`, reverseD: `M ${cx} ${cy} V ${py}` };
  }
  const r = Math.min(8, Math.abs(dx) / 2, Math.max(2, (midY - py) / 2));
  const dir = dx > 0 ? 1 : -1;
  return {
    d: `M ${px} ${py} V ${midY - r} Q ${px} ${midY} ${px + dir * r} ${midY} H ${cx - dir * r} Q ${cx} ${midY} ${cx} ${midY + r} V ${cy}`,
    reverseD: `M ${cx} ${cy} V ${midY + r} Q ${cx} ${midY} ${cx - dir * r} ${midY} H ${px + dir * r} Q ${px} ${midY} ${px} ${midY - r} V ${py}`,
  };
}

function listPath(px: number, py: number, cx: number, cy: number) {
  const r = Math.min(8, Math.max(2, cx - px), Math.max(2, cy - py));
  return {
    d: `M ${px} ${py} V ${cy - r} Q ${px} ${cy} ${px + r} ${cy} H ${cx}`,
    reverseD: `M ${cx} ${cy} H ${px + r} Q ${px} ${cy} ${px} ${cy - r} V ${py}`,
  };
}

function collectRects(el: HTMLDivElement): Map<string, DOMRect> {
  const rects = new Map<string, DOMRect>();
  for (const node of el.querySelectorAll<HTMLElement>("[data-org-node]")) {
    const id = node.dataset.orgNode;
    if (id) rects.set(id, node.getBoundingClientRect());
  }
  return rects;
}

function buildNodeEdges(
  id: string,
  meta: NonNullable<ReturnType<OrgModel["byId"]["get"]>>,
  pRect: DOMRect,
  base: DOMRect,
  rects: Map<string, DOMRect>,
  model: OrgModel,
  listMode: boolean,
) {
  const portX = listMode ? pRect.left - base.left + 12 : pRect.left - base.left + pRect.width / 2;
  const portY = pRect.bottom - base.top;
  const list: EdgeGeom[] = [];
  let escalated = false;
  for (const cid of meta.children) {
    const cRect = rects.get(cid);
    if (!cRect) continue;
    const key = `${id}>${cid}`;
    escalated = escalated || model.escalationEdges.has(key);
    const cx = listMode ? cRect.left - base.left : cRect.left - base.left + cRect.width / 2;
    const cy = listMode ? cRect.top - base.top + cRect.height / 2 : cRect.top - base.top;
    const paths = listMode ? listPath(portX, portY, cx, cy) : treePath(portX, portY, cx, cy);
    list.push({ key, parentId: id, childId: cid, ...paths });
  }
  return { portX, portY, escalated, list };
}

function measureOrgStage(
  el: HTMLDivElement,
  model: OrgModel,
  listMode: boolean,
  spotlight: Set<string>,
): MeasureResult {
  const base = el.getBoundingClientRect();
  const rects = collectRects(el);
  const edges: EdgeGeom[] = [];
  const ports: PortGeom[] = [];
  for (const id of model.order) {
    const meta = model.byId.get(id);
    const pRect = rects.get(id);
    if (!meta || !pRect || meta.children.length === 0) continue;
    const built = buildNodeEdges(id, meta, pRect, base, rects, model, listMode);
    edges.push(...built.list);
    ports.push({
      id,
      x: built.portX,
      y: built.portY,
      escalated: built.escalated,
      dimmed: spotlight.size > 0 && !spotlight.has(id),
    });
  }
  return { width: Math.round(base.width), height: Math.round(base.height), edges, ports };
}

function useOrgGeometry(
  stageEl: HTMLDivElement | null,
  model: OrgModel,
  listMode: boolean,
  spotlight: Set<string>,
): MeasureResult {
  const [geom, setGeom] = useState<MeasureResult>({ width: 0, height: 0, edges: [], ports: [] });

  useLayoutEffect(() => {
    if (!stageEl) return;
    const el = stageEl;
    const sync = () => setGeom(measureOrgStage(el, model, listMode, spotlight));
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageEl, model, listMode, spotlight]);

  return geom;
}

function OrgEdgeGlyph({
  edge,
  esc,
  dim,
  reduced,
}: {
  edge: EdgeGeom;
  esc: boolean;
  dim: boolean;
  reduced: boolean | null;
}) {
  return (
    <g style={{ opacity: dim ? 0.25 : 1, transition: "opacity 180ms ease" }}>
      <path
        d={edge.d}
        fill="none"
        stroke={
          esc ? "var(--ui-warning)" : "color-mix(in srgb, var(--ui-foreground) 18%, transparent)"
        }
        strokeWidth={esc ? 1.75 : 1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {esc && !reduced ? (
        <motion.path
          d={edge.reverseD}
          fill="none"
          stroke="var(--ui-warning)"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray="12 120"
          initial={{ strokeDashoffset: 132 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
    </g>
  );
}

function OrgLines({
  stageEl,
  model,
  listMode,
  spotlight,
}: {
  stageEl: HTMLDivElement | null;
  model: OrgModel;
  listMode: boolean;
  spotlight: Set<string>;
}) {
  const reduced = useReducedMotion();
  const geom = useOrgGeometry(stageEl, model, listMode, spotlight);
  if (!geom.width || !geom.height) return null;

  return (
    <svg
      aria-hidden="true"
      width={geom.width}
      height={geom.height}
      viewBox={`0 0 ${geom.width} ${geom.height}`}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {geom.edges.map((edge) => (
        <OrgEdgeGlyph
          key={edge.key}
          edge={edge}
          esc={model.escalationEdges.has(edge.key)}
          dim={spotlight.size > 0 && !(spotlight.has(edge.parentId) && spotlight.has(edge.childId))}
          reduced={reduced}
        />
      ))}
      {geom.ports.map((port) => (
        <circle
          key={port.id}
          cx={port.x}
          cy={port.y}
          r={3.1}
          fill="var(--ui-card)"
          stroke={
            port.escalated
              ? "var(--ui-warning)"
              : "color-mix(in srgb, var(--ui-foreground) 26%, transparent)"
          }
          strokeWidth={1.5}
          style={{ opacity: port.dimmed ? 0.25 : 1, transition: "opacity 180ms ease" }}
        />
      ))}
    </svg>
  );
}
interface ResolvedEscalation {
  escalation: OrgEscalation;
  from: OrgNode;
  to: OrgNode;
}

interface OrgMeta {
  node: OrgNode;
  depth: number;
  posInSet: number;
  setSize: number;
  parentId?: string;
  children: string[];
  directPeople: OrgNode[];
  ownedAgents: OrgNode[];
  owner?: OrgNode;
  effectiveStatus?: OrgAgentStatus;
  escalations: ResolvedEscalation[];
  leafSpan: number;
}

interface OrgModel {
  roots: string[];
  order: string[];
  levels: string[][];
  byId: Map<string, OrgMeta>;
  escalations: ResolvedEscalation[];
  escalationEdges: Set<string>;
  peopleCount: number;
  agentCount: number;
  workingCount: number;
  waitingCount: number;
  treeMinWidth: number;
}

const ORG_PALETTE = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-pink)",
  "var(--ui-palette-green)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-cyan)",
] as const;

function orgAgentColor(node: OrgNode, index: number): string {
  if (node.color) return node.color;
  return ORG_PALETTE[index % ORG_PALETTE.length] ?? "var(--ui-palette-blue)";
}

function nearestPerson(id: string | undefined, map: Map<string, OrgNode>): OrgNode | undefined {
  const seen = new Set<string>();
  let cur = id;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const node = map.get(cur);
    if (!node) return undefined;
    if (node.kind === "person") return node;
    cur = node.parent;
  }
  return undefined;
}

function collectOwnedAgents(
  id: string,
  childrenMap: Map<string, string[]>,
  map: Map<string, OrgNode>,
): OrgNode[] {
  const result: OrgNode[] = [];
  const init = childrenMap.get(id) ?? [];
  const stack: string[] = [];
  for (let i = init.length - 1; i >= 0; i -= 1) stack.push(init[i]!);
  const seen = new Set<string>();
  while (stack.length > 0) {
    const cid = stack.pop();
    if (!cid || seen.has(cid)) continue;
    seen.add(cid);
    const child = map.get(cid);
    if (!child || child.kind !== "agent") continue;
    result.push(child);
    const sub = childrenMap.get(cid) ?? [];
    for (let i = sub.length - 1; i >= 0; i -= 1) stack.push(sub[i]!);
  }
  return result;
}

function traceEscalationEdges(
  fromId: string,
  toId: string,
  map: Map<string, OrgNode>,
  edges: Set<string>,
) {
  let cur: string | undefined = fromId;
  const guard = new Set<string>();
  while (cur && cur !== toId && !guard.has(cur)) {
    guard.add(cur);
    const parent: string | undefined = map.get(cur)?.parent;
    if (!parent) break;
    edges.add(`${parent}>${cur}`);
    cur = parent;
  }
}

function resolveEscalations(escalations: OrgEscalation[] | undefined, map: Map<string, OrgNode>) {
  const list: ResolvedEscalation[] = [];
  const edges = new Set<string>();
  const byTarget = new Map<string, ResolvedEscalation[]>();
  const waiting = new Set<string>();

  for (const esc of escalations ?? []) {
    const from = map.get(esc.from);
    const to = from
      ? ((esc.to ? map.get(esc.to) : undefined) ?? nearestPerson(from.parent, map))
      : undefined;
    if (!from || !to) continue;
    const resolved: ResolvedEscalation = { escalation: esc, from, to };
    list.push(resolved);
    waiting.add(from.id);
    const bucket = byTarget.get(to.id) ?? [];
    bucket.push(resolved);
    byTarget.set(to.id, bucket);
    traceEscalationEdges(from.id, to.id, map, edges);
  }
  return { list, edges, byTarget, waiting };
}

function indexNodes(nodes: OrgNode[]) {
  const map = new Map<string, OrgNode>();
  const valid: OrgNode[] = [];
  for (const n of nodes) {
    if (!n.id || map.has(n.id)) continue;
    map.set(n.id, n);
    valid.push(n);
  }
  const childrenMap = new Map<string, string[]>();
  const roots: string[] = [];
  for (const n of valid) {
    if (n.parent && n.parent !== n.id && map.has(n.parent)) {
      const list = childrenMap.get(n.parent) ?? [];
      list.push(n.id);
      childrenMap.set(n.parent, list);
    } else {
      roots.push(n.id);
    }
  }
  return { map, valid, childrenMap, roots };
}

function countOrgSummary(valid: OrgNode[], byId: Map<string, OrgMeta>) {
  let peopleCount = 0;
  let agentCount = 0;
  let workingCount = 0;
  for (const n of valid) {
    if (n.kind === "person") peopleCount += 1;
    else {
      agentCount += 1;
      if (byId.get(n.id)?.effectiveStatus === "working") workingCount += 1;
    }
  }
  return { peopleCount, agentCount, workingCount };
}

function createMeta(
  node: OrgNode,
  depth: number,
  posInSet: number,
  setSize: number,
  parentId: string | undefined,
  kids: string[],
  map: Map<string, OrgNode>,
  childrenMap: Map<string, string[]>,
  esc: ReturnType<typeof resolveEscalations>,
): OrgMeta {
  const effectiveStatus =
    node.kind === "agent"
      ? esc.waiting.has(node.id)
        ? "waiting"
        : (node.status ?? "working")
      : undefined;
  return {
    node,
    depth,
    posInSet,
    setSize,
    parentId,
    children: kids,
    directPeople: kids.map((k) => map.get(k)!).filter((k) => k.kind === "person"),
    ownedAgents: collectOwnedAgents(node.id, childrenMap, map),
    owner: node.kind === "agent" ? nearestPerson(parentId, map) : undefined,
    effectiveStatus,
    escalations: esc.byTarget.get(node.id) ?? [],
    leafSpan: 1,
  };
}

function buildOrgModel(nodes: OrgNode[], escalations?: OrgEscalation[]): OrgModel {
  const { map, valid, childrenMap, roots } = indexNodes(nodes);
  const esc = resolveEscalations(escalations, map);
  const byId = new Map<string, OrgMeta>();
  const order: string[] = [];
  const levels: string[][] = [];
  const visited = new Set<string>();

  function walk(
    id: string,
    depth: number,
    posInSet: number,
    setSize: number,
    parentId?: string,
  ): number {
    if (visited.has(id)) return 1;
    visited.add(id);
    const node = map.get(id)!;
    const kids = (childrenMap.get(id) ?? []).filter((k) => !visited.has(k));
    order.push(id);
    (levels[depth] ??= []).push(id);
    const meta = createMeta(node, depth, posInSet, setSize, parentId, kids, map, childrenMap, esc);
    byId.set(id, meta);
    const span = kids.reduce(
      (acc, kid, i) => acc + walk(kid, depth + 1, i + 1, kids.length, id),
      0,
    );
    meta.leafSpan = Math.max(1, span);
    return meta.leafSpan;
  }

  const totalSpan = roots.reduce((acc, rid, i) => acc + walk(rid, 0, i + 1, roots.length), 0);
  const counts = countOrgSummary(valid, byId);
  return {
    roots,
    order,
    levels,
    byId,
    escalations: esc.list,
    escalationEdges: esc.edges,
    ...counts,
    waitingCount: esc.list.length,
    treeMinWidth: Math.max(1, totalSpan) * 212,
  };
}

function chainToRoot(id: string | null, byId: Map<string, OrgMeta>): Set<string> {
  const set = new Set<string>();
  let cur = id ?? undefined;
  while (cur && !set.has(cur)) {
    set.add(cur);
    cur = byId.get(cur)?.parentId;
  }
  return set;
}

function nextListFocus(
  key: string,
  currentId: string,
  meta: OrgMeta,
  order: string[],
): string | null {
  const idx = order.indexOf(currentId);
  if (key === "ArrowUp") return order[Math.max(0, idx - 1)] ?? null;
  if (key === "ArrowDown") return order[Math.min(order.length - 1, idx + 1)] ?? null;
  if (key === "ArrowLeft") return meta.parentId ?? null;
  if (key === "ArrowRight") return meta.children[0] ?? null;
  return null;
}

function nextTreeFocus(
  key: string,
  currentId: string,
  meta: OrgMeta,
  levels: string[][],
): string | null {
  if (key === "ArrowUp") return meta.parentId ?? null;
  if (key === "ArrowDown") return meta.children[0] ?? null;
  const row = levels[meta.depth] ?? [];
  const col = row.indexOf(currentId);
  if (key === "ArrowLeft") return row[Math.max(0, col - 1)] ?? null;
  if (key === "ArrowRight") return row[Math.min(row.length - 1, col + 1)] ?? null;
  return null;
}

function nextOrgFocus(
  key: string,
  currentId: string,
  model: OrgModel,
  listMode: boolean,
): string | null {
  const meta = model.byId.get(currentId);
  if (!meta) return null;
  if (key === "Home") return model.order[0] ?? null;
  if (key === "End") return model.order[model.order.length - 1] ?? null;
  return listMode
    ? nextListFocus(key, currentId, meta, model.order)
    : nextTreeFocus(key, currentId, meta, model.levels);
}
function EscalationBox({
  item,
  color,
  onApprove,
  onReply,
}: {
  item: ResolvedEscalation;
  color: string;
  onApprove?: (esc: OrgEscalation) => void;
  onReply?: (esc: OrgEscalation) => void;
}) {
  const labels = useOrgLabels();
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-warning/10 p-3 ring-1 ring-warning/25">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-warning">
        <OrgAgentTile seed={item.from.id} color={color} size="xs" />
        <span>{labels.requestConfirm(item.from.name)}</span>
      </div>
      {item.escalation.label ? (
        <p className="text-[13px] font-medium leading-snug text-foreground">
          {item.escalation.label}
        </p>
      ) : null}
      {onApprove || onReply ? (
        <div className="flex items-center justify-end gap-2 pt-0.5">
          {onReply ? (
            <button
              type="button"
              onClick={() => onReply(item.escalation)}
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.reply}
            </button>
          ) : null}
          {onApprove ? (
            <button
              type="button"
              data-org-approve=""
              onClick={() => onApprove(item.escalation)}
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.approve}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface AgentSubListProps {
  title: string;
  ids: string[];
  model: OrgModel;
  colors: Map<string, string>;
}

function AgentSubList({ title, ids, model, colors }: AgentSubListProps) {
  const labels = useOrgLabels();
  if (ids.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">{title}</div>
      {ids.map((id) => {
        const sub = model.byId.get(id);
        if (!sub) return null;
        const st = sub.effectiveStatus ?? "working";
        const tileColor = colors.get(id) ?? "var(--ui-palette-blue)";
        return (
          <div key={id} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <OrgAgentTile seed={id} color={tileColor} size="xs" />
              <span className="truncate font-medium text-foreground">{sub.node.name}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {sub.node.logo ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-3 items-center justify-center [&_svg]:size-3"
                >
                  {sub.node.logo}
                </span>
              ) : null}
              {st === "waiting" ? (
                <span className={orgStates.waitPill}>{orgStatusLabel(st, labels)}</span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  {orgStatusLabel(st, labels)}
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AgentToolsGrid({ tools }: { tools: OrgTool[] }) {
  const labels = useOrgLabels();
  if (tools.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">{labels.toolsTitle}</div>
      <div className="grid grid-cols-2 gap-1.5">
        {tools.map((t) => (
          <span key={t.name} className="flex items-center gap-1.5 text-xs text-foreground">
            <span
              aria-hidden="true"
              className="inline-flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-3.5"
            >
              {t.logo ?? <span className="text-[9px] font-semibold">{t.name.slice(0, 1)}</span>}
            </span>
            <span className="truncate">{t.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
/** 节点卡片按钮的属性选择器 */
const orgNodeSelector = (id: string) => `[data-org-node="${id.replace(/["\\]/g, "\\$&")}"]`;

function useOrgListMode(host: HTMLElement | null, minWidth: number): boolean {
  const [listMode, setListMode] = useState(false);
  useEffect(() => {
    if (!host || typeof ResizeObserver === "undefined") return;
    const sync = () =>
      setListMode(host.clientWidth > 0 && host.clientWidth < Math.max(580, minWidth));
    const ro = new ResizeObserver(sync);
    ro.observe(host);
    return () => ro.disconnect();
  }, [host, minWidth]);
  return listMode;
}

/** 新出现的升级请求经 aria-live 播报 */
function useEscalationLive(model: OrgModel, labels: AgentOrgChartLabels): string {
  const seen = useRef<Set<string>>(new Set(model.escalations.map((e) => e.escalation.id)));
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const fresh = model.escalations.filter((item) => !seen.current.has(item.escalation.id));
    for (const item of fresh) seen.current.add(item.escalation.id);
    const last = fresh.at(-1);
    if (!last) return;
    setMsg(labels.escalationAnnounce(last.from.name, last.to.name, last.escalation.label));
  }, [model.escalations, labels]);
  return msg;
}

type SelectionProps = Pick<
  AgentOrgChartBaseProps,
  "selectedId" | "defaultSelectedId" | "onSelectedIdChange"
>;

/** 详情节点的受控 / 非受控选择 */
function useOrgSelection(host: HTMLElement | null, model: OrgModel, props: SelectionProps) {
  const [inner, setInner] = useState<string | null>(props.defaultSelectedId ?? null);
  const controlled = props.selectedId !== undefined;
  const raw = controlled ? props.selectedId : inner;
  const openedId = raw && model.byId.has(raw) ? raw : null;
  const change = (id: string | null) => {
    if (!controlled) setInner(id);
    props.onSelectedIdChange?.(id);
  };
  const open = (id: string) => change(openedId === id ? null : id);
  const close = (restoreFocus = true) => {
    if (restoreFocus && openedId) {
      host?.querySelector<HTMLElement>(orgNodeSelector(openedId))?.focus();
    }
    change(null);
  };
  return { openedId, open, close };
}

function useOrgInteraction(
  host: HTMLElement | null,
  model: OrgModel,
  listMode: boolean,
  props: SelectionProps,
) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const selection = useOrgSelection(host, model, props);
  const activeId = (focusedId && model.byId.has(focusedId) ? focusedId : model.order[0]) ?? "";
  const onKeyMove = (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = nextOrgFocus(event.key, id, model, listMode);
    if (!next || next === id) return;
    event.preventDefault();
    setFocusedId(next);
    host?.querySelector<HTMLButtonElement>(orgNodeSelector(next))?.focus();
  };
  const spotTarget = selection.openedId ?? hoveredId ?? focusedId;
  const spotlight = useMemo(() => chainToRoot(spotTarget, model.byId), [spotTarget, model.byId]);
  return { activeId, spotlight, setFocusedId, setHoveredId, onKeyMove, ...selection };
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentOrgChartProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    onApprove: _onApprove,
    onReply: _onReply,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function buildAgentColors(model: OrgModel): Map<string, string> {
  const map = new Map<string, string>();
  let idx = 0;
  for (const id of model.order) {
    const n = model.byId.get(id)?.node;
    if (n?.kind === "agent") {
      map.set(id, orgAgentColor(n, idx));
      idx += 1;
    }
  }
  return map;
}

interface ViewProps {
  model: OrgModel;
  colors: Map<string, string>;
  activeId: string;
  openedId: string | null;
  spotlight: Set<string>;
  onFocusNode: (id: string) => void;
  onHoverNode: (id: string | null) => void;
  onOpen: (id: string) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function OrgNodeCard({ id, ...props }: ViewProps & { id: string }) {
  const meta = props.model.byId.get(id);
  if (!meta) return null;
  return (
    <OrgCard
      meta={meta}
      colors={props.colors}
      activeId={props.activeId}
      selected={props.openedId === id}
      dimmed={props.spotlight.size > 0 && !props.spotlight.has(id)}
      onFocusNode={props.onFocusNode}
      onHoverNode={props.onHoverNode}
      onOpen={props.onOpen}
      onKeyMove={props.onKeyMove}
    />
  );
}

function OrgTreeBranch(props: ViewProps & { id: string }) {
  const meta = props.model.byId.get(props.id);
  if (!meta) return null;
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-[196px]">
        <OrgNodeCard {...props} />
      </div>
      {meta.children.length > 0 ? (
        <div className="flex items-start justify-center gap-4">
          {meta.children.map((cid) => (
            <OrgTreeBranch key={cid} {...props} id={cid} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function OrgListView(props: ViewProps) {
  return (
    <div className="relative z-10 flex flex-col gap-3">
      {props.model.order.map((id) => (
        <div key={id} style={{ paddingLeft: (props.model.byId.get(id)?.depth ?? 0) * 24 }}>
          <OrgNodeCard {...props} id={id} />
        </div>
      ))}
    </div>
  );
}

function OrgSummary({ model, labels }: { model: OrgModel; labels: AgentOrgChartLabels }) {
  return (
    <div
      data-slot="agent-org-chart-summary"
      className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-muted-foreground"
    >
      {model.waitingCount > 0 ? (
        <span className={orgStates.waitPill}>{labels.waitingCount(model.waitingCount)}</span>
      ) : null}
      <span>{labels.summary(model.peopleCount, model.workingCount, model.agentCount)}</span>
    </div>
  );
}

function OrgStage({
  titleId,
  listMode,
  viewProps,
}: {
  titleId: string;
  listMode: boolean;
  viewProps: ViewProps;
}) {
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setStageEl}
      role="tree"
      aria-labelledby={titleId}
      data-slot="agent-org-chart-stage"
      className="relative w-full py-1"
    >
      <OrgLines
        stageEl={stageEl}
        model={viewProps.model}
        listMode={listMode}
        spotlight={viewProps.spotlight}
      />
      {listMode ? (
        <OrgListView {...viewProps} />
      ) : (
        <div className="relative z-10 flex items-start justify-center gap-6">
          {viewProps.model.roots.map((rid) => (
            <OrgTreeBranch key={rid} {...viewProps} id={rid} />
          ))}
        </div>
      )}
    </div>
  );
}

interface OrgBoardProps {
  props: AgentOrgChartBaseProps;
  model: OrgModel;
  host: HTMLElement | null;
  titleId: string;
}

function OrgBoard({ props, model, host, titleId }: OrgBoardProps) {
  const colors = useMemo(() => buildAgentColors(model), [model]);
  const listMode = useOrgListMode(host, model.treeMinWidth);
  const ui = useOrgInteraction(host, model, listMode, props);
  const openedMeta = ui.openedId ? model.byId.get(ui.openedId) : undefined;
  const viewProps: ViewProps = {
    model,
    colors,
    activeId: ui.activeId,
    openedId: ui.openedId,
    spotlight: ui.spotlight,
    onFocusNode: ui.setFocusedId,
    onHoverNode: ui.setHoveredId,
    onOpen: ui.open,
    onKeyMove: ui.onKeyMove,
  };
  return (
    <>
      <OrgStage titleId={titleId} listMode={listMode} viewProps={viewProps} />
      {openedMeta ? (
        <OrgDetail
          key={`${openedMeta.node.id}:${listMode ? "list" : "tree"}`}
          host={host}
          meta={openedMeta}
          model={model}
          colors={colors}
          onApprove={props.onApprove}
          onReply={props.onReply}
          onClose={ui.close}
        />
      ) : null}
    </>
  );
}

const EMPTY_ORG: AgentOrgChartData = { nodes: [] };

export function AgentOrgChart<TSource = AgentOrgChartData>(props: AgentOrgChartProps<TSource>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const titleId = useId();
  const data = useAdaptedData(props) ?? EMPTY_ORG;
  const model = useMemo(() => buildOrgModel(data.nodes, data.escalations), [data]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_ORG_CHART_LABELS, ...props.labels }),
    [props.labels],
  );
  const liveMsg = useEscalationLive(model, labels);
  const status = resolveDataStatus(props.status, model.order.length === 0);

  return (
    <article
      ref={setHost}
      data-slot="agent-org-chart"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(orgStates.root, props.className)}
      {...nativeArticleProps(props)}
    >
      <OrgLabelsContext.Provider value={labels}>
        <div data-slot="agent-org-chart-header" className={orgStates.header}>
          <h2 id={titleId} className="text-sm font-semibold text-foreground">
            {props.title ?? "组织架构"}
          </h2>
          {status === "success" ? <OrgSummary model={model} labels={labels} /> : null}
        </div>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          <OrgBoard props={props} model={model} host={host} titleId={titleId} />
        </DataState>
        <output aria-live="polite" className="sr-only">
          {liveMsg}
        </output>
      </OrgLabelsContext.Provider>
    </article>
  );
}
