"use client";

import { cn } from "@matt-ui/utils";
import { useRef, useLayoutEffect, useMemo, useState } from "react";
import { MachineCard, MachineHeading } from "./agent-state-machine.cards.js";
import { MachineDetail } from "./agent-state-machine.detail.js";
import {
  machineLayout,
  machineTime,
  machineCount,
  type MachineNode,
  type MachineEdge,
  type MachineLayout,
} from "./agent-state-machine.model.js";
import { MachineLines, machinePaths } from "./agent-state-machine.paths.js";
import type { AgentStateMachineProps } from "./agent-state-machine.types.js";
import {
  agentStateMachineVariants,
  machineMotion,
  machineSurface,
  machineTrigger,
} from "./agent-state-machine.variants.js";

function useMachineSize() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(804);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const size = entries[0]?.contentRect.width;
      if (size) setWidth(size);
    });
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);
  return { container, width };
}
type Item = MachineNode | MachineEdge;
function useMachineSelection(model: MachineLayout, onSelect: AgentStateMachineProps["onSelect"]) {
  const [selected, setSelected] = useState<string>();
  const [hover, setHover] = useState<string>();
  const key = hover ?? selected;
  const lookup = (id: string) =>
    model.nodes.find((n) => n.key === id) ?? model.edges.find((e) => e.key === id);
  const active = key ? lookup(key) : undefined;
  if (selected && !lookup(selected)) setSelected(undefined);
  function select(item: Item | null) {
    setSelected(item?.key);
    onSelect?.(
      !item ? null : "state" in item ? { state: item.state } : { transition: item.transition },
    );
  }
  function events(item: Item) {
    return { onMouseEnter: () => setHover(item.key), onMouseLeave: () => setHover(undefined) };
  }
  return { active, selected, select, events };
}
function nodeLabel(node: MachineNode, now: boolean) {
  const stats = [node.time, node.visits ? machineCount(node.visits, true) : ""]
    .filter(Boolean)
    .join(" · ");
  return [node.state.label, stats || (!now ? "未到达" : ""), now ? "当前状态" : ""]
    .filter(Boolean)
    .join(" ");
}
function related(node: MachineNode, active: Item | undefined) {
  if (!active || active === node) return true;
  if ("from" in active) return node === active.from || node === active.to;
  return node.exits.some((e) => e.to === active) || active.exits.some((e) => e.to === node);
}

type Control = ReturnType<typeof useMachineSelection> &
  Pick<AgentStateMachineProps, "current" | "onApprove" | "onReject">;
function MachineDiagram({ model, control }: { model: MachineLayout; control: Control }) {
  const { active, current } = control;
  const paths = useMemo(() => machinePaths(model), [model]);
  const first = model.nodes[0];
  if (!first) return <p className="m-0 py-10 text-center text-muted-foreground">暂无状态</p>;
  return (
    <div
      className="relative w-full overflow-clip"
      dir="ltr"
      style={{ height: model.height * model.scale }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: model.width, height: model.height, transform: `scale(${model.scale})` }}
      >
        <MachineNodes model={model} control={control} />
        <MachineLines paths={paths} first={first} active={active} current={current} />
        <MachineCounts paths={paths} control={control} />
      </div>
    </div>
  );
}
function MachineNodes({ model, control }: { model: MachineLayout; control: Control }) {
  const { active, current, events } = control;
  return model.nodes.map((node) => {
    const now = node.state.id === current;
    return (
      <MachineDetail
        key={node.key}
        item={node}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-node"
            aria-label={nodeLabel(node, now)}
            aria-current={now ? "step" : undefined}
            {...events(node)}
            className={cn(
              machineTrigger,
              "h-[58px] w-[150px] rounded-lg bg-card text-card-foreground dark:bg-muted",
              !related(node, active) && "bg-muted/50 text-muted-foreground",
              now && "shadow-md",
              now && machineSurface(node.state.kind),
            )}
            style={{ left: node.x - 75, top: node.y - 29 }}
          >
            <MachineCard node={node} now={now} />
          </button>
        }
      />
    );
  });
}
function MachineCounts({
  paths,
  control,
}: {
  paths: ReturnType<typeof machinePaths>;
  control: Control;
}) {
  const { active, events } = control;
  return paths.map(({ edge, x, y }) => {
    const count = machineCount(edge.count, true);
    const dim = active && active !== edge && active !== edge.from && active !== edge.to;
    return (
      <MachineDetail
        key={edge.key}
        item={edge}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-count"
            aria-label={`${edge.transition.label}：${edge.from.state.label} → ${edge.to.state.label}，${count}`}
            {...events(edge)}
            className={cn(
              machineTrigger,
              "h-[18px] min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-md bg-card px-1 text-[11px] leading-[18px] text-card-foreground dark:bg-muted",
              (!edge.count || dim) && "text-muted-foreground",
            )}
            style={{ left: x, top: y }}
          >
            {count}
          </button>
        }
      />
    );
  });
}
export function AgentStateMachine({
  states,
  transitions,
  agent,
  title,
  current,
  formatTime = machineTime,
  onSelect,
  onApprove,
  onReject,
  className,
  ...props
}: AgentStateMachineProps) {
  const { container, width } = useMachineSize();
  const model = useMemo(
    () => machineLayout(states, transitions, width, formatTime),
    [states, transitions, width, formatTime],
  );
  const selection = useMachineSelection(model, onSelect);
  const active = current === undefined ? undefined : model.map.get(current);
  return (
    <div
      data-slot="agent-state-machine"
      className={cn(agentStateMachineVariants, className)}
      {...props}
    >
      <style>{machineMotion}</style>
      <div ref={container}>
        <MachineHeading
          agent={agent}
          title={title}
          active={active}
          total={model.nodes.reduce((sum, node) => sum + node.total, 0)}
        />
        <MachineDiagram model={model} control={{ ...selection, current, onApprove, onReject }} />
      </div>
    </div>
  );
}
