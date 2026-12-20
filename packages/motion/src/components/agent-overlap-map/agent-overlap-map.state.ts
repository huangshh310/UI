import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { OverlapAnchor } from "./agent-overlap-map.detail.js";
import type { OverlapAgentNode, OverlapModel } from "./agent-overlap-map.model.js";
import type { AgentOverlapMapBaseProps } from "./agent-overlap-map.types.js";

export function useNarrowContainer(ref: RefObject<HTMLElement | null>): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => setNarrow(el.clientWidth > 0 && el.clientWidth < 560);
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return narrow;
}

export function measureAnchor(root: HTMLElement | null, button: HTMLElement): OverlapAnchor {
  if (!root) return { x: 8, y: 48, above: false };
  const rb = root.getBoundingClientRect();
  const bb = button.getBoundingClientRect();
  const cardWidth = Math.min(284, Math.max(200, rb.width - 16));
  const rawX = bb.left - rb.left + bb.width / 2 - cardWidth / 2;
  const x = Math.max(8, Math.min(rb.width - cardWidth - 8, rawX));
  const above = rb.bottom - bb.bottom < 185 && bb.top - rb.top > 185;
  return { x, y: above ? bb.top - rb.top - 8 : bb.bottom - rb.top + 8, above };
}

function collectAgentFocus(model: OverlapModel, agent: OverlapAgentNode) {
  const activeConflicts = new Set(agent.conflictIds);
  const activeAgents = new Set<string>([agent.key]);
  for (const c of model.conflicts) {
    if (!activeConflicts.has(c.id)) continue;
    for (const k of c.agentKeys) activeAgents.add(k);
  }
  return { activeConflicts, activeAgents };
}

export function computeFocus(
  model: OverlapModel,
  conflictId: string | null,
  agentKey: string | null,
): { activeConflicts: Set<string> | null; activeAgents: Set<string> | null } {
  if (conflictId) {
    const c = model.conflicts.find((item) => item.id === conflictId);
    if (c) return { activeConflicts: new Set([c.id]), activeAgents: new Set(c.agentKeys) };
  }
  if (agentKey) {
    const a = model.agents.get(agentKey);
    if (a) return collectAgentFocus(model, a);
  }
  return { activeConflicts: null, activeAgents: null };
}

function resolveAgentKey(
  controlledPerson: string | null | undefined,
  innerAgent: string | null,
  model: OverlapModel,
): string | null {
  if (controlledPerson === undefined) return innerAgent;
  if (controlledPerson === null) return null;
  if (innerAgent && model.agents.get(innerAgent)?.person.id === controlledPerson) return innerAgent;
  return model.allAgents.find((a) => a.person.id === controlledPerson)?.key ?? null;
}

function initialAgentKey(defaultPersonId: string | null | undefined, model: OverlapModel) {
  if (!defaultPersonId) return null;
  return model.allAgents.find((a) => a.person.id === defaultPersonId)?.key ?? null;
}

function useOverlapSelection(props: AgentOverlapMapBaseProps, model: OverlapModel) {
  const [innerConflict, setInnerConflict] = useState<string | null>(
    props.defaultSelectedConflictId ?? null,
  );
  const [innerAgent, setInnerAgent] = useState<string | null>(() =>
    initialAgentKey(props.defaultSelectedPersonId, model),
  );
  const [innerHover, setInnerHover] = useState<string | null>(
    props.defaultHighlightedConflictId ?? null,
  );
  const selectedConflictId =
    props.selectedConflictId !== undefined ? props.selectedConflictId : innerConflict;
  const selectedAgentKey = useMemo(
    () => resolveAgentKey(props.selectedPersonId, innerAgent, model),
    [props.selectedPersonId, innerAgent, model],
  );
  const highlightedConflictId =
    props.highlightedConflictId !== undefined ? props.highlightedConflictId : innerHover;
  return {
    selectedConflictId,
    selectedAgentKey,
    highlightedConflictId,
    setInnerConflict,
    setInnerAgent,
    setInnerHover,
  };
}

function useOverlapActions(
  props: AgentOverlapMapBaseProps,
  sel: ReturnType<typeof useOverlapSelection>,
  openTrigger: (el: HTMLButtonElement, root: HTMLElement | null) => void,
) {
  const setHighlight = (id: string | null) => {
    if (props.highlightedConflictId === undefined) sel.setInnerHover(id);
    props.onHighlightConflict?.(id);
  };
  const closeAll = () => {
    if (sel.selectedConflictId !== null) {
      if (props.selectedConflictId === undefined) sel.setInnerConflict(null);
      props.onSelectConflict?.(null);
    }
    if (sel.selectedAgentKey !== null) {
      if (props.selectedPersonId === undefined) sel.setInnerAgent(null);
      props.onSelectPerson?.(null);
    }
  };
  const toggleConflict = (id: string, el: HTMLButtonElement, root: HTMLElement | null) => {
    const next = sel.selectedConflictId === id ? null : id;
    if (props.selectedConflictId === undefined) sel.setInnerConflict(next);
    if (props.selectedPersonId === undefined) sel.setInnerAgent(null);
    if (sel.selectedAgentKey !== null) props.onSelectPerson?.(null);
    props.onSelectConflict?.(next);
    openTrigger(el, root);
  };
  const toggleAgent = (
    agent: OverlapAgentNode,
    el: HTMLButtonElement,
    root: HTMLElement | null,
  ) => {
    const next = sel.selectedAgentKey === agent.key ? null : agent.key;
    sel.setInnerAgent(next);
    if (props.selectedConflictId === undefined) sel.setInnerConflict(null);
    if (sel.selectedConflictId !== null) props.onSelectConflict?.(null);
    props.onSelectPerson?.(next ? agent.person.id : null);
    openTrigger(el, root);
  };
  return { setHighlight, closeAll, toggleConflict, toggleAgent };
}

export function useOverlapState(
  props: AgentOverlapMapBaseProps,
  model: OverlapModel,
  narrow: boolean,
) {
  const sel = useOverlapSelection(props, model);
  const [hoverAgent, setHoverAgent] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<OverlapAnchor & { narrow: boolean }>({
    x: 8,
    y: 56,
    above: false,
    narrow,
  });
  const triggerRef = useRef<HTMLElement | null>(null);
  const openTrigger = (el: HTMLButtonElement, root: HTMLElement | null) => {
    triggerRef.current = el;
    setAnchor({ ...measureAnchor(root, el), narrow });
  };
  const actions = useOverlapActions(props, sel, openTrigger);
  return {
    selectedConflictId: anchor.narrow === narrow ? sel.selectedConflictId : null,
    selectedAgentKey: anchor.narrow === narrow ? sel.selectedAgentKey : null,
    highlightedConflictId: sel.highlightedConflictId,
    hoverAgent,
    setHoverAgent,
    anchor,
    triggerRef,
    ...actions,
  };
}
