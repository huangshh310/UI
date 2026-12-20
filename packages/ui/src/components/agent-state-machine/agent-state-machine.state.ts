import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_AGENT_STATE_MACHINE_LABELS,
  defaultMachineValue,
  machineLayout,
  machineTime,
  type MachineEdge,
  type MachineLayout,
  type MachineNode,
} from "./agent-state-machine.model.js";
import type {
  AgentStateMachineBaseProps,
  AgentStateMachineData,
} from "./agent-state-machine.types.js";

export type MachineItem = MachineNode | MachineEdge;

export function useMachineSize() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(804);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined" || !container.current) return;
    const observer = new ResizeObserver((entries) => {
      const size = entries[0]?.contentRect.width;
      if (size) setWidth(size);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return { container, width };
}

function lookupItem(model: MachineLayout, id: string | null | undefined): MachineItem | undefined {
  if (!id) return undefined;
  return (
    model.nodes.find((n) => n.key === id || n.state.id === id) ??
    model.edges.find((e) => e.key === id || e.transition.id === id)
  );
}

export function useMachineSelection(
  model: MachineLayout,
  options: Pick<
    AgentStateMachineBaseProps,
    "selected" | "defaultSelected" | "onSelectedChange" | "onSelect"
  >,
) {
  const { selected, defaultSelected, onSelectedChange, onSelect } = options;
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelected ?? null);
  const [hover, setHover] = useState<string>();
  const rawSelected = selected === undefined ? innerSelected : selected;
  const selectedItem = lookupItem(model, rawSelected);
  const active = hover ? lookupItem(model, hover) : selectedItem;

  function select(item: MachineItem | null) {
    const nextKey = item?.key ?? null;
    if (selected === undefined) setInnerSelected(nextKey);
    onSelectedChange?.(nextKey);
    onSelect?.(
      !item ? null : "state" in item ? { state: item.state } : { transition: item.transition },
    );
  }
  function events(item: MachineItem) {
    return { onMouseEnter: () => setHover(item.key), onMouseLeave: () => setHover(undefined) };
  }
  return { active, selectedKey: selectedItem?.key, select, events };
}

export function useMachineRuntime(
  props: AgentStateMachineBaseProps,
  data: AgentStateMachineData | undefined,
  width: number,
) {
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STATE_MACHINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatTime = useMemo(
    () => props.formatTime ?? ((ms: number) => machineTime(ms, labels)),
    [props.formatTime, labels],
  );
  const formatValue = props.formatValue ?? defaultMachineValue;
  const model = useMemo(
    () => machineLayout(data?.states ?? [], data?.transitions ?? [], width, formatTime),
    [data?.states, data?.transitions, width, formatTime],
  );
  const selection = useMachineSelection(model, props);
  const current = props.current ?? data?.current;
  return { labels, formatValue, model, selection, current };
}
