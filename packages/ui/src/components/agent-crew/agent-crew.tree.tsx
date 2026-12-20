"use client";

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { CrewCard } from "./agent-crew.card.js";
import { CrewDetails } from "./agent-crew.details.js";
import { CrewGlow, CrewLinks, useJourneys } from "./agent-crew.links.js";
import { layoutCrew, type CrewLayout, type CrewNode } from "./agent-crew.model.js";
import type {
  AgentCrewBaseProps,
  AgentCrewLabels,
  CrewAction,
  CrewAgent,
  CrewHandoff,
} from "./agent-crew.types.js";
import { crewCardClass, crewFocus } from "./agent-crew.variants.js";

const noTransfers: readonly CrewHandoff[] = [];

const useCrewLayout = (root: CrewAgent) => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(760);
  useLayoutEffect(() => {
    const tree = ref.current!;
    const measure = () => setWidth(tree.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(tree);
    return () => observer.disconnect();
  }, []);
  const layout = useMemo(() => layoutCrew(root, width), [root, width]);
  return { ref, layout };
};

const horizontal = (node: CrewNode, layout: CrewLayout, forward: boolean) => {
  const direction = forward ? 1 : -1;
  if (!layout.wide) return node.index + direction;
  const adjacent = layout.nodes.filter((n) => n.branch === node.branch + direction);
  const target = adjacent.find((n) => n.depth === node.depth) ?? adjacent[0];
  return target?.index ?? node.index;
};

const nextIndex = (node: CrewNode, layout: CrewLayout, key: string) => {
  const { nodes, wide } = layout;
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return nodes.length - 1;
    case "ArrowRight":
      return horizontal(node, layout, true);
    case "ArrowLeft":
      return horizontal(node, layout, false);
    case "ArrowUp":
      return wide && node.depth === 1 ? 0 : node.index - 1;
    case "ArrowDown":
      return node.index + 1;
    default:
      return undefined;
  }
};

interface MemberContext {
  focus: (id: string) => void;
  navigate: (event: KeyboardEvent<HTMLElement>, node: CrewNode) => void;
  onSteer: AgentCrewBaseProps["onSteer"];
  onSelect: AgentCrewBaseProps["onSelect"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  palette: readonly string[];
  labels: AgentCrewLabels;
  motion: ReturnType<typeof useJourneys>;
}

const CrewPanel = ({
  agent,
  ctx,
}: {
  agent: CrewAgent;
  ctx: Pick<MemberContext, "onSteer" | "formatCost" | "formatValue" | "labels">;
}) => (
  <Popover.Portal>
    <Popover.Positioner
      sideOffset={6}
      collisionPadding={10}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup
        data-slot="crew-details"
        className="box-border max-h-[var(--available-height)] w-[var(--anchor-width)] max-w-[var(--available-width)] overflow-y-auto rounded-xl border border-solid border-border bg-card p-2.5 font-sans text-xs leading-4 text-card-foreground shadow-lg outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 [&_*]:box-border"
      >
        <CrewDetails
          agent={agent}
          onSteer={ctx.onSteer}
          formatCost={ctx.formatCost}
          formatValue={ctx.formatValue}
          labels={ctx.labels}
        />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

const Member = ({
  node,
  tabStop,
  ctx,
}: {
  node: CrewNode;
  tabStop: boolean;
  ctx: MemberContext;
}) => {
  const { agent, x, y, width, height, depth, branch } = node;
  const style = {
    "--crew-color": ctx.palette[branch % ctx.palette.length],
    top: y,
    left: x,
    width: width || "100%",
    height,
  } as CSSProperties;
  return (
    <Popover.Root onOpenChange={(open) => open && ctx.onSelect?.(agent)}>
      <Popover.Trigger
        role="treeitem"
        aria-level={depth + 1}
        data-slot="agent-crew-card"
        data-crew-card={agent.id}
        tabIndex={tabStop ? 0 : -1}
        onFocus={() => ctx.focus(agent.id)}
        onKeyDown={(event) => ctx.navigate(event, node)}
        style={style}
        className={cn(crewFocus, crewCardClass)}
      >
        <CrewCard node={node} labels={ctx.labels} formatValue={ctx.formatValue} />
        <CrewGlow node={node} {...ctx.motion} />
      </Popover.Trigger>
      <CrewPanel agent={agent} ctx={ctx} />
    </Popover.Root>
  );
};

const useCrewNavigation = (layout: CrewLayout, ref: React.RefObject<HTMLDivElement | null>) => {
  return (event: KeyboardEvent<HTMLElement>, node: CrewNode) => {
    const index = nextIndex(node, layout, event.key);
    if (index === undefined) return;
    event.preventDefault();
    ref.current?.querySelectorAll<HTMLElement>("[data-crew-card]")[index]?.focus();
  };
};

export interface CrewTreeProps {
  root: CrewAgent;
  handoffs?: readonly CrewHandoff[];
  onSteer: AgentCrewBaseProps["onSteer"];
  onSelect: AgentCrewBaseProps["onSelect"];
  formatCost: (amount: number) => string;
  formatValue: (value: number) => string;
  palette: readonly string[];
  labels: AgentCrewLabels;
  name: string;
}

export const CrewTree = (props: CrewTreeProps) => {
  const { root, handoffs = noTransfers, onSelect, onSteer, labels, name } = props;
  const { ref, layout } = useCrewLayout(root);
  const [announcement, announce] = useState("");
  const [focused, focus] = useState(root.id);
  const motion = useJourneys(layout, handoffs, announce, labels);
  const tabId = layout.byId.has(focused) ? focused : root.id;
  const navigate = useCrewNavigation(layout, ref);
  const steer = (agent: CrewAgent, action: CrewAction, message?: string) => {
    onSteer?.(agent, action, message);
    announce(labels.announcedAction(agent.name, action));
  };
  const ctx: MemberContext = {
    focus,
    navigate,
    onSteer: onSteer ? steer : undefined,
    onSelect,
    formatCost: props.formatCost,
    formatValue: props.formatValue,
    palette: props.palette,
    labels,
    motion,
  };
  return (
    <>
      <div
        role="tree"
        data-slot="agent-crew-tree"
        aria-label={name}
        ref={ref}
        className="relative w-full"
        style={{ height: layout.height }}
      >
        <CrewLinks layout={layout} trips={motion.trips} palette={props.palette} />
        {layout.nodes.map((node) => (
          <Member key={node.agent.id} node={node} tabStop={tabId === node.agent.id} ctx={ctx} />
        ))}
      </div>
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </>
  );
};
