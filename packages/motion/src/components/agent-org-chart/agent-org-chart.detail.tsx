import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, type RefObject } from "react";
import { OrgAgentTile, OrgAvatar } from "./agent-org-chart.art.js";
import { orgStatusLabel, useOrgLabels } from "./agent-org-chart.context.js";
import type { OrgMeta, OrgModel } from "./agent-org-chart.model.js";
import { AgentSubList, AgentToolsGrid, EscalationBox } from "./agent-org-chart.parts.js";
import { orgNodeSelector } from "./agent-org-chart.state.js";
import type { OrgEscalation } from "./agent-org-chart.types.js";
import { orgStates } from "./agent-org-chart.variants.js";

export interface OrgDetailProps {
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

export function OrgDetail(props: OrgDetailProps) {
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
