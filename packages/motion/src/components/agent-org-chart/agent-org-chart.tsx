"use client";

import { cn } from "@matt-ui/utils";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { OrgCard } from "./agent-org-chart.card.js";
import { OrgDetail } from "./agent-org-chart.detail.js";
import { OrgLines } from "./agent-org-chart.lines.js";
import {
  buildOrgModel,
  chainToRoot,
  nextOrgFocus,
  orgAgentColor,
  type OrgModel,
} from "./agent-org-chart.model.js";
import type { AgentOrgChartProps } from "./agent-org-chart.types.js";
import { orgStates } from "./agent-org-chart.variants.js";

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
