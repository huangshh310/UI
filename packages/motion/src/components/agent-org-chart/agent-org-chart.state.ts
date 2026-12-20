import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { chainToRoot, nextOrgFocus, type OrgModel } from "./agent-org-chart.model.js";
import type { AgentOrgChartBaseProps, AgentOrgChartLabels } from "./agent-org-chart.types.js";

/** 节点卡片按钮的属性选择器 */
export const orgNodeSelector = (id: string) => `[data-org-node="${id.replace(/["\\]/g, "\\$&")}"]`;

export function useOrgListMode(host: HTMLElement | null, minWidth: number): boolean {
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
export function useEscalationLive(model: OrgModel, labels: AgentOrgChartLabels): string {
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

export function useOrgInteraction(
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
