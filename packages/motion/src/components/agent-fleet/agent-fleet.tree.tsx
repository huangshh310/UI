import { cn } from "@matt-ui/utils";
import { motion, useIsPresent } from "motion/react";
import { FleetChild, type FleetView } from "./agent-fleet.card.js";
import type { FleetAgent } from "./agent-fleet.types.js";

const rowHeight = 106;

interface FleetRow {
  agent: FleetAgent;
  level: number;
  parent: number;
}

function flattenFleet(nodes: readonly FleetAgent[]) {
  const rows: FleetRow[] = [];
  function append(children: readonly FleetAgent[], level: number, parent: number) {
    for (const agent of children) {
      const index = rows.push({ agent, level, parent }) - 1;
      if (agent.children?.length) append(agent.children, level + 1, index);
    }
  }
  append(nodes, 1, -1);
  return rows;
}

function fleetPath(fromY: number, toY: number, side: boolean, indent: number) {
  const sign = Math.sign(toY - fromY);
  const radius = Math.min(7, Math.abs(toY - fromY) / 2, side ? 7 : indent / 3);
  if (!sign) return `M0 ${fromY} H56`;
  const x = side ? 28 : indent * 0.65;
  const start = side
    ? ["M0", fromY, "H", x - radius, "Q", x, fromY, x, fromY + sign * radius]
    : ["M", x, fromY];
  return [
    ...start,
    "V",
    toY - sign * radius,
    "Q",
    x,
    toY,
    x + radius,
    toY,
    "H",
    side ? 56 : indent,
  ].join(" ");
}

interface FleetTreeProps {
  agent: FleetAgent;
  index: number;
  mainHeight: number;
  wide: boolean;
  indent: number;
  id: string;
  view: FleetView;
  reduced: boolean;
}

interface FleetNodeProps {
  item: FleetRow;
  row: number;
  wide: boolean;
  indent: number;
  origin: number;
  height: number;
  duration: number;
  view: FleetView;
}

function fleetParentY(parent: number, wide: boolean, origin: number) {
  if (parent < 0) return wide ? origin : -8;
  return parent * rowHeight + 96;
}

function FleetLink(props: Omit<FleetNodeProps, "view"> & { left: number; delay: number }) {
  const { item, row, indent, wide, origin, height, duration, left, delay } = props;
  const present = useIsPresent();
  const { agent: child, parent } = item;
  const side = wide && parent === -1;
  const from = fleetParentY(parent, wide, origin);
  const to = row * rowHeight + 21;
  const muted = child.status === "queued" || child.status === "stopped";
  return (
    <motion.svg
      aria-hidden
      width={side ? 56 : indent}
      height={height}
      style={{ left: side ? 0 : left - indent }}
      className={cn(
        "pointer-events-none absolute top-0 overflow-visible",
        muted ? "text-muted-foreground/40" : "text-(--fleet-blue)",
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration }}
    >
      <motion.path
        d={fleetPath(from, to, side, indent)}
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.5}
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        exit={{ pathLength: 0 }}
        transition={{ duration, delay: present ? delay : 0 }}
      />
      {(row === 0 || parent === row - 1) && (
        <circle
          cx={side ? 0 : indent * 0.65}
          cy={from}
          r={3}
          className="fill-card"
          stroke="currentColor"
          strokeOpacity={0.65}
          strokeWidth={1.5}
        />
      )}
    </motion.svg>
  );
}

function FleetNode(props: FleetNodeProps) {
  const { item, row, wide, indent, duration, view } = props;
  const { agent: child, level } = item;
  const left = (wide ? 56 : indent) + (level - 1) * indent;
  const delay = !duration ? 0 : Math.min(row * 0.04, 0.16);
  return (
    <>
      <FleetLink {...props} left={left} delay={delay} />
      <motion.div
        role="treeitem"
        tabIndex={-1}
        aria-level={level}
        className="absolute rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{
          top: row * rowHeight,
          left,
          width: wide ? 240 : undefined,
          right: wide ? undefined : 0,
          transformOrigin: "left center",
        }}
        initial={{ x: -8, scale: 0.97, opacity: 0 }}
        animate={{ x: 0, scale: 1, opacity: 1 }}
        exit={{ x: -8, scale: 0.97, opacity: 0, transition: { duration } }}
        transition={{ duration, delay, ease: "easeOut" }}
      >
        <FleetChild agent={child} view={view} />
      </motion.div>
    </>
  );
}

export function FleetTree(props: FleetTreeProps) {
  const { agent, index, mainHeight, wide, indent, id, view, reduced } = props;
  const present = useIsPresent();
  const rows = flattenFleet(agent.children ?? []);
  const height = rows.length * rowHeight - 10;
  const origin = index * 104 + 48;
  const top = wide ? Math.max(0, Math.min(mainHeight - height, origin - height / 2)) : 0;
  const duration = reduced ? 0 : 0.22;
  return (
    <motion.div
      inert={!present}
      aria-hidden={!present}
      style={
        wide
          ? { position: "absolute", left: 288, top, width: "calc(100% - 288px)" }
          : { order: index * 2 + 1 }
      }
      initial={{ height: wide ? height : 0 }}
      animate={{ height }}
      exit={{ height: wide ? height : 0 }}
      transition={{ duration: wide ? 0 : duration, ease: "easeInOut" }}
    >
      <div
        id={id}
        data-slot="agent-fleet-tree"
        role="tree"
        aria-label={view.labels.subagentsLabel(agent.name)}
        tabIndex={-1}
        className="relative outline-none"
        style={{ height }}
      >
        {rows.map((item, row) => (
          <FleetNode
            key={item.agent.id}
            item={item}
            row={row}
            wide={wide}
            indent={indent}
            origin={origin - top}
            height={height}
            duration={duration}
            view={view}
          />
        ))}
      </div>
    </motion.div>
  );
}
