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
import { CrewHeader } from "./agent-crew.projects.js";
import type { AgentCrewProps, CrewAction, CrewAgent, CrewHandoff } from "./agent-crew.types.js";
import {
  agentCrewVariants,
  crewCardClass,
  crewFocus,
  crewMotion,
  crewPalette,
} from "./agent-crew.variants.js";

const noTransfers: readonly CrewHandoff[] = [];
const costInDollars = (n: number) => (n > 0 && n < 0.01 ? "<$0.01" : "$" + n.toFixed(2));
const actionLabels: Record<CrewAction, string> = {
  message: "已发送消息",
  pause: "已暂停",
  stop: "已停止",
  resume: "已继续",
  approve: "已批准",
  decline: "已拒绝",
  retry: "已重试",
};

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

interface MemberProps {
  node: CrewNode;
  tabStop: boolean;
  focus: (id: string) => void;
  navigate: (event: KeyboardEvent<HTMLElement>, node: CrewNode) => void;
  onSteer: AgentCrewProps["onSteer"];
  onSelect: AgentCrewProps["onSelect"];
  formatCost: (amount: number) => string;
  motion: ReturnType<typeof useJourneys>;
}

const Member = ({
  node,
  tabStop,
  focus,
  navigate,
  onSteer,
  onSelect,
  formatCost,
  motion,
}: MemberProps) => {
  const { agent, x, y, width, height, depth, branch } = node;
  const style = {
    "--crew-color": crewPalette[branch % crewPalette.length],
    top: y,
    left: x,
    width: width || "100%",
    height,
  } as CSSProperties;
  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (open) onSelect?.(agent);
      }}
    >
      <Popover.Trigger
        role="treeitem"
        aria-level={depth + 1}
        data-crew-card={agent.id}
        tabIndex={tabStop ? 0 : -1}
        onFocus={() => focus(agent.id)}
        onKeyDown={(event) => navigate(event, node)}
        style={style}
        className={cn(crewFocus, crewCardClass)}
      >
        <CrewCard node={node} />
        <CrewGlow node={node} {...motion} />
      </Popover.Trigger>
      <CrewPanel agent={agent} onSteer={onSteer} formatCost={formatCost} />
    </Popover.Root>
  );
};

const CrewPanel = ({
  agent,
  onSteer,
  formatCost,
}: Pick<MemberProps, "onSteer" | "formatCost"> & { agent: CrewAgent }) => (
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
        <CrewDetails agent={agent} onSteer={onSteer} formatCost={formatCost} />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

type TreeProps = Pick<
  AgentCrewProps,
  "root" | "handoffs" | "onSteer" | "onSelect" | "formatCost"
> & { name: string };

const useCrewNavigation = (layout: CrewLayout, ref: React.RefObject<HTMLDivElement | null>) => {
  const navigate = (event: KeyboardEvent<HTMLElement>, node: CrewNode) => {
    const index = nextIndex(node, layout, event.key);
    if (index === undefined) return;
    event.preventDefault();
    ref.current?.querySelectorAll<HTMLElement>("[data-crew-card]")[index]?.focus();
  };
  return navigate;
};
const CrewTree = ({
  root,
  handoffs = noTransfers,
  onSelect,
  onSteer,
  formatCost = costInDollars,
  name,
}: TreeProps) => {
  const { ref, layout } = useCrewLayout(root);
  const [announcement, announce] = useState("");
  const [focused, focus] = useState(root.id);
  const motion = useJourneys(layout, handoffs, announce);
  const tabId = layout.byId.has(focused) ? focused : root.id;
  const navigate = useCrewNavigation(layout, ref);
  const steer = (agent: CrewAgent, action: CrewAction, message?: string) => {
    onSteer?.(agent, action, message);
    announce(agent.name + "：" + actionLabels[action]);
  };
  const actions = onSteer ? steer : undefined;
  const memberProps = { focus, navigate, onSteer: actions, onSelect, formatCost, motion };
  return (
    <>
      <div
        role="tree"
        aria-label={name}
        ref={ref}
        className="relative w-full"
        style={{ height: layout.height }}
      >
        <CrewLinks layout={layout} trips={motion.trips} />
        {layout.nodes.map((node) => (
          <Member
            key={node.agent.id}
            node={node}
            tabStop={tabId === node.agent.id}
            {...memberProps}
          />
        ))}
      </div>
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </>
  );
};

const countCrew = (root: CrewAgent) => {
  let working = 0;
  let needs = 0;
  let total = 0;
  const visit = (agent: CrewAgent) => {
    total++;
    if (agent.status === "active") working++;
    if (agent.status === "waiting" || agent.status === "failed") needs++;
    agent.children?.forEach(visit);
  };
  visit(root);
  return { working, needs, total };
};

export const AgentCrew = ({
  root,
  title = "智能体团队",
  projects,
  project,
  onProjectChange,
  handoffs,
  onSteer,
  onSelect,
  formatCost,
  className,
  ...props
}: AgentCrewProps) => {
  const current = projects?.find((item) => item.id === project) ?? projects?.[0];
  const name = current?.name ?? title;
  return (
    <div data-slot="agent-crew" className={cn(agentCrewVariants, className)} {...props}>
      <CrewTree
        key={current?.id ?? root.id}
        name={name}
        root={root}
        handoffs={handoffs}
        onSteer={onSteer}
        onSelect={onSelect}
        formatCost={formatCost}
      />
      <CrewHeader
        name={name}
        projects={projects}
        project={current?.id}
        onProjectChange={onProjectChange}
        {...countCrew(root)}
      />
      <style>{crewMotion}</style>
    </div>
  );
};
