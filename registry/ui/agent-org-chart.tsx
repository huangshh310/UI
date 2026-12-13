// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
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
    "group relative flex w-full flex-col rounded-[14px] p-[2px] text-left outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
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
    "m-0 w-[280px] max-w-[calc(100vw-24px)] rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl outline-none",
  iconBtn:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
} as const;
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

export interface AgentOrgChartProps extends Omit<ComponentProps<"section">, "title"> {
  nodes: OrgNode[];
  escalations?: OrgEscalation[];
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  title?: string;
}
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
  onOpen: (id: string, trigger: HTMLButtonElement) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function EscalationStrip({ meta, colors }: { meta: OrgMeta; colors: Map<string, string> }) {
  const first = meta.escalations[0]!;
  const color = colors.get(first.from.id) ?? "var(--ui-warning)";
  const label =
    meta.escalations.length === 1
      ? `${first.from.name} 请求确认`
      : `${meta.escalations.length} 项待确认`;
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
  if (meta.escalations.length > 0) return <EscalationStrip meta={meta} colors={colors} />;
  if (meta.directPeople.length > 0) {
    return (
      <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
        <span className="flex items-center -space-x-1">
          {meta.directPeople.slice(0, 3).map((p) => (
            <OrgAvatar key={p.id} node={p} size="xs" className="rounded-full ring-1 ring-card" />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">管理 {meta.directPeople.length} 位成员</span>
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
              color={colors.get(a.id) ?? "var(--ui-primary)"}
              size="xs"
            />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">负责 {meta.ownedAgents.length} 个智能体</span>
      </span>
    );
  }
  return (
    <span className={cn(orgStates.cardFooter, "text-muted-foreground")}>
      <span className="truncate">独立成员</span>
    </span>
  );
}

function AgentFooter({ meta }: { meta: OrgMeta }) {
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
        <span className={orgStates.waitPill}>{orgStatusLabel(status)}</span>
      ) : (
        <span className="shrink-0 text-[11px] text-muted-foreground">{orgStatusLabel(status)}</span>
      )}
    </span>
  );
}

function CardBody({ meta, color }: { meta: OrgMeta; color: string }) {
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
            {node.role ?? "团队成员"}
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
            <span className="truncate">{node.model ?? "智能体"}</span>
          </span>
        )}
      </span>
    </span>
  );
}

function cardExtraSr(meta: OrgMeta): string {
  const parts: string[] = [];
  if (meta.node.tools?.length) {
    parts.push(`工具：${meta.node.tools.map((t) => t.name).join("、")}`);
  }
  if (meta.escalations.length) {
    parts.push(
      `待确认：${meta.escalations.map((e) => e.escalation.label ?? e.from.name).join("；")}`,
    );
  }
  return parts.join("，");
}

function OrgCard(props: OrgCardProps) {
  const { meta, colors, activeId, selected, dimmed } = props;
  const { node } = meta;
  const color = colors.get(node.id) ?? "var(--ui-primary)";
  const extra = cardExtraSr(meta);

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
      onClick={(e) => props.onOpen(node.id, e.currentTarget)}
      onKeyDown={(e) => props.onKeyMove(node.id, e)}
      className={cn(
        orgStates.cardShell,
        meta.escalations.length > 0 ? orgStates.cardEscalated : orgStates.cardNormal,
        dimmed && "opacity-35",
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
interface OrgDetailProps {
  root: RefObject<HTMLElement | null>;
  meta: OrgMeta;
  model: OrgModel;
  colors: Map<string, string>;
  anchor: { x: number; y: number; above: boolean };
  onApprove?: (escalation: OrgEscalation) => void;
  onReply?: (escalation: OrgEscalation) => void;
  onClose: () => void;
}

function useOrgDialogFocus(
  panelRef: RefObject<HTMLDialogElement | null>,
  root: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const target =
      panelRef.current?.querySelector<HTMLButtonElement>("[data-org-approve]") ?? panelRef.current;
    target?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    const onPointer = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node || panelRef.current?.contains(node)) return;
      if (root.current?.contains(node) && (node as HTMLElement).closest?.("[data-org-node]"))
        return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelRef, root, onClose]);
}

function PersonDetailBody(
  props: Pick<OrgDetailProps, "meta" | "model" | "colors" | "onApprove" | "onReply">,
) {
  const { meta, model, colors, onApprove, onReply } = props;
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
          <span className="text-muted-foreground">汇报给</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={parent} size="xs" />
            <span>{parent.name}</span>
          </span>
        </div>
      ) : null}
      <AgentSubList
        title={`负责 ${meta.ownedAgents.length} 个智能体`}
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
  const subIds = meta.children.filter((id) => model.byId.get(id)?.node.kind === "agent");
  return (
    <div className="flex flex-col gap-3">
      {meta.owner ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">负责人</span>
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <OrgAvatar node={meta.owner} size="xs" />
            <span>{meta.owner.name}</span>
          </span>
        </div>
      ) : null}
      {meta.node.task ? (
        <div className="flex items-start justify-between gap-3 text-xs">
          <span className="shrink-0 text-muted-foreground">当前</span>
          <span className="text-right leading-snug text-foreground">{meta.node.task}</span>
        </div>
      ) : null}
      <AgentToolsGrid tools={meta.node.tools ?? []} />
      <AgentSubList
        title={`${subIds.length} 个子智能体`}
        ids={subIds}
        model={model}
        colors={colors}
      />
    </div>
  );
}

function DetailSubtitle({ meta }: { meta: OrgMeta }) {
  const { node } = meta;
  if (node.kind === "person") {
    return (
      <span className="truncate text-xs text-muted-foreground">{node.role ?? "团队成员"}</span>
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
      <span className="truncate">{node.model ?? "智能体"}</span>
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
        {st ? <span className={stCls}>{orgStatusLabel(st)}</span> : null}
        <button type="button" aria-label="关闭详情" onClick={onClose} className={orgStates.iconBtn}>
          <X aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function OrgDetail(props: OrgDetailProps) {
  const { meta, model, colors, anchor, onClose, root } = props;
  const panelRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reduced = useReducedMotion();
  useOrgDialogFocus(panelRef, root, onClose);
  const color = colors.get(meta.node.id) ?? "var(--ui-primary)";

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: anchor.above ? 4 : -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14 }}
      className="absolute z-30"
      style={{
        left: anchor.x,
        top: anchor.y,
        transform: anchor.above ? "translate(-50%, -100%)" : "translateX(-50%)",
      }}
    >
      <dialog
        ref={panelRef}
        open
        aria-labelledby={titleId}
        tabIndex={-1}
        className={orgStates.dialog}
      >
        <DetailHeader meta={meta} color={color} titleId={titleId} onClose={onClose} />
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

const HUES = [242, 286, 168, 344, 152, 54, 212] as const;

function orgAgentColor(node: OrgNode, index: number): string {
  if (node.color) return node.color;
  const hue = HUES[index % HUES.length] ?? 242;
  return `oklch(from var(--ui-info, var(--primary)) l c ${hue})`;
}

function orgStatusLabel(status?: OrgAgentStatus): string {
  if (status === "waiting") return "待确认";
  if (status === "idle") return "空闲";
  return "工作中";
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
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-warning/10 p-3 ring-1 ring-warning/25">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-warning">
        <OrgAgentTile seed={item.from.id} color={color} size="xs" />
        <span>{item.from.name} 请求确认</span>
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
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              回复
            </button>
          ) : null}
          {onApprove ? (
            <button
              type="button"
              data-org-approve=""
              onClick={() => onApprove(item.escalation)}
              className="inline-flex h-7 cursor-pointer items-center rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
            >
              批准
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function AgentSubList({
  title,
  ids,
  model,
  colors,
}: {
  title: string;
  ids: string[];
  model: OrgModel;
  colors: Map<string, string>;
}) {
  if (ids.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">{title}</div>
      {ids.map((id) => {
        const sub = model.byId.get(id);
        if (!sub) return null;
        const st = sub.effectiveStatus ?? "working";
        return (
          <div key={id} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <OrgAgentTile seed={id} color={colors.get(id) ?? "var(--ui-primary)"} size="xs" />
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
                <span className={orgStates.waitPill}>{orgStatusLabel(st)}</span>
              ) : (
                <span className="text-[11px] text-muted-foreground">{orgStatusLabel(st)}</span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function AgentToolsGrid({ tools }: { tools: OrgTool[] }) {
  if (tools.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/70 pt-2.5">
      <div className="text-[11px] text-muted-foreground">使用工具</div>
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
function useOrgListMode(root: RefObject<HTMLElement | null>, minWidth: number): boolean {
  const [listMode, setListMode] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const sync = () => setListMode(el.clientWidth > 0 && el.clientWidth < Math.max(580, minWidth));
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [root, minWidth]);
  return listMode;
}

function useEscalationLive(model: OrgModel): string {
  const seen = useRef<Set<string>>(new Set(model.escalations.map((e) => e.escalation.id)));
  const [msg, setMsg] = useState("");
  useEffect(() => {
    for (const item of model.escalations) {
      if (seen.current.has(item.escalation.id)) continue;
      seen.current.add(item.escalation.id);
      const detail = item.escalation.label ? `：${item.escalation.label}` : "";
      setMsg(`${item.from.name} 向 ${item.to.name} 发起升级请求${detail}`);
    }
  }, [model.escalations]);
  return msg;
}

function computeAnchor(root: HTMLElement | null, trigger: HTMLButtonElement) {
  const box = root?.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  if (!box) return { x: 146, y: 110, above: false };
  const rawX = rect.left - box.left + rect.width / 2;
  const x = Math.max(146, Math.min(box.width - 146, rawX));
  const belowY = rect.bottom - box.top + 8;
  const above = belowY + 240 > box.height && rect.top - box.top > 200;
  return { x, y: above ? rect.top - box.top - 8 : belowY, above };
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
  onOpen: (id: string, trigger: HTMLButtonElement) => void;
  onKeyMove: (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function OrgTreeBranch(props: ViewProps & { id: string }) {
  const meta = props.model.byId.get(props.id);
  if (!meta) return null;
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-[196px]">
        <OrgCard
          meta={meta}
          colors={props.colors}
          activeId={props.activeId}
          selected={props.openedId === props.id}
          dimmed={props.spotlight.size > 0 && !props.spotlight.has(props.id)}
          onFocusNode={props.onFocusNode}
          onHoverNode={props.onHoverNode}
          onOpen={props.onOpen}
          onKeyMove={props.onKeyMove}
        />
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
      {props.model.order.map((id) => {
        const meta = props.model.byId.get(id)!;
        return (
          <div key={id} style={{ paddingLeft: meta.depth * 24 }}>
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
          </div>
        );
      })}
    </div>
  );
}

function OrgHeader({ title, model }: { title: string; model: OrgModel }) {
  return (
    <div className={orgStates.header}>
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-muted-foreground">
        {model.waitingCount > 0 ? (
          <span className={orgStates.waitPill}>{model.waitingCount} 项待确认</span>
        ) : null}
        <span>
          {model.peopleCount} 人 · {model.workingCount}/{model.agentCount} 运行中
        </span>
      </div>
    </div>
  );
}

interface OpenedNode {
  id: string;
  listMode: boolean;
  anchor: { x: number; y: number; above: boolean };
  trigger: HTMLButtonElement;
}

function useOrgInteraction(
  root: RefObject<HTMLElement | null>,
  model: OrgModel,
  listMode: boolean,
) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [opened, setOpened] = useState<OpenedNode | null>(null);
  const activeOpened = opened && opened.listMode === listMode ? opened : null;

  const activeId = (focusedId && model.byId.has(focusedId) ? focusedId : model.order[0]) ?? "";
  const open = useCallback(
    (id: string, trigger: HTMLButtonElement) =>
      setOpened((prev) =>
        prev?.id === id && prev.listMode === listMode
          ? null
          : { id, listMode, anchor: computeAnchor(root.current, trigger), trigger },
      ),
    [root, listMode],
  );
  const close = useCallback(
    () =>
      setOpened((prev) => {
        prev?.trigger.focus();
        return null;
      }),
    [],
  );
  const onKeyMove = useCallback(
    (id: string, event: ReactKeyboardEvent<HTMLButtonElement>) => {
      const next = nextOrgFocus(event.key, id, model, listMode);
      if (!next || next === id) return;
      event.preventDefault();
      setFocusedId(next);
      root.current?.querySelector<HTMLButtonElement>(`[data-org-node="${next}"]`)?.focus();
    },
    [model, listMode, root],
  );
  const spotTarget = activeOpened?.id ?? hoveredId ?? focusedId;
  const spotlight = useMemo(() => chainToRoot(spotTarget, model.byId), [spotTarget, model.byId]);
  return {
    activeId,
    opened: activeOpened,
    spotlight,
    setFocusedId,
    setHoveredId,
    open,
    close,
    onKeyMove,
  };
}

function OrgStage({
  title,
  listMode,
  viewProps,
}: {
  title: string;
  listMode: boolean;
  viewProps: ViewProps;
}) {
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setStageEl} role="tree" aria-label={title} className="relative w-full py-1">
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

export function AgentOrgChart(props: AgentOrgChartProps) {
  const { nodes, escalations, onApprove, onReply, title = "组织架构", className, ...rest } = props;
  const rootRef = useRef<HTMLElement>(null);
  const instanceId = useId();
  const model = useMemo(() => buildOrgModel(nodes, escalations), [nodes, escalations]);
  const colors = useMemo(() => buildAgentColors(model), [model]);
  const listMode = useOrgListMode(rootRef, model.treeMinWidth);
  const liveMsg = useEscalationLive(model);
  const ui = useOrgInteraction(rootRef, model, listMode);
  const openedMeta = ui.opened ? model.byId.get(ui.opened.id) : undefined;
  const viewProps: ViewProps = {
    model,
    colors,
    activeId: ui.activeId,
    openedId: ui.opened?.id ?? null,
    spotlight: ui.spotlight,
    onFocusNode: ui.setFocusedId,
    onHoverNode: ui.setHoveredId,
    onOpen: ui.open,
    onKeyMove: ui.onKeyMove,
  };

  return (
    <section
      ref={rootRef}
      data-slot="agent-org-chart"
      aria-label={`${title} ${instanceId}`}
      className={cn(orgStates.root, className)}
      {...rest}
    >
      <OrgHeader title={title} model={model} />
      <OrgStage title={title} listMode={listMode} viewProps={viewProps} />
      {openedMeta && ui.opened ? (
        <OrgDetail
          root={rootRef}
          meta={openedMeta}
          model={model}
          colors={colors}
          anchor={ui.opened.anchor}
          onApprove={onApprove}
          onReply={onReply}
          onClose={ui.close}
        />
      ) : null}
      <output aria-live="polite" className="sr-only">
        {liveMsg}
      </output>
    </section>
  );
}
