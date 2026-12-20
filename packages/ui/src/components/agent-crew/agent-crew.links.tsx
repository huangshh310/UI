import { useEffect, useRef, useState } from "react";
import { crewRoute, type CrewLayout, type CrewNode } from "./agent-crew.model.js";
import type { AgentCrewLabels, CrewHandoff } from "./agent-crew.types.js";

const branchPath = (parent: CrewNode, node: CrewNode, wide: boolean) => {
  const y = parent.y + parent.height;
  if (!wide || node.depth > 1) {
    const x = node.x - 7;
    return `M${x} ${y} V${node.y + 15} q0 5 5 5 h2`;
  }
  const x = parent.x + parent.width / 2;
  const target = node.x + node.width / 2;
  if (target === x) return `M${x} ${y} V${node.y}`;
  const dx = Math.sign(target - x) * 6;
  return `M${x} ${y} v14 q0 6 ${dx} 6 H${target - dx} q${dx} 0 ${dx} 6 V${node.y}`;
};

interface Journey {
  id: string;
  up: CrewNode[];
  down: CrewNode[];
  to: CrewNode;
}

export const useJourneys = (
  layout: CrewLayout,
  handoffs: readonly CrewHandoff[],
  announce: (text: string) => void,
  labels: AgentCrewLabels,
) => {
  const [trips, setTrips] = useState<Journey[]>([]);
  const seen = useRef<Set<string>>(null);
  const frames = useRef(new Set<number>());
  useEffect(() => {
    const pending = frames.current;
    return () => {
      for (const frame of pending) cancelAnimationFrame(frame);
      pending.clear();
    };
  }, []);
  useEffect(() => {
    if (!seen.current) {
      seen.current = new Set(handoffs.map((item) => item.id));
      return;
    }
    const fresh: Journey[] = [];
    const messages: string[] = [];
    for (const item of handoffs) {
      if (seen.current.has(item.id)) continue;
      const from = layout.byId.get(item.from);
      const to = layout.byId.get(item.to);
      if (!from || !to) continue;
      seen.current.add(item.id);
      fresh.push({ id: item.id, ...crewRoute(from, to), to });
      messages.push(labels.announcedHandoff(from.agent.name, to.agent.name, item.label));
    }
    if (!fresh.length) return;
    announce(messages.join("；"));
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => {
      frames.current.delete(frame);
      setTrips((prev) => [...prev, ...fresh]);
    });
    frames.current.add(frame);
  }, [layout, handoffs, announce, labels]);
  const finish = (id: string) => setTrips((prev) => prev.filter((trip) => trip.id !== id));
  return { trips, finish };
};

const Transfer = ({
  layout,
  trip,
  palette,
}: {
  layout: CrewLayout;
  trip: Journey;
  palette: readonly string[];
}) => {
  const steps = [...trip.up, ...trip.down];
  return (
    <>
      {steps.map((step, i) => {
        const node = layout.byId.get(step.agent.id);
        if (!node?.parent) return null;
        return (
          <path
            key={node.agent.id}
            data-crew-light=""
            d={branchPath(node.parent, node, layout.wide)}
            stroke={palette[node.branch % palette.length]}
            strokeWidth={2.5}
            strokeDasharray=".24 1.5"
            strokeDashoffset={0.24}
            pathLength={1}
            style={{
              animationDelay: `calc(${i} * var(--ui-duration-slow))`,
              animationDirection: i < trip.up.length ? "reverse" : "normal",
            }}
          />
        );
      })}
    </>
  );
};

const BranchJoint = ({
  node,
  wide,
  palette,
}: {
  node: CrewNode;
  wide: boolean;
  palette: readonly string[];
}) => {
  const offset =
    wide && !node.depth ? node.width / 2 : Math.min(28, Math.max(0, node.width - 176)) - 7;
  return (
    <circle
      cx={node.x + offset}
      cy={node.y + node.height}
      r={3}
      stroke={palette[node.branch % palette.length]}
      strokeOpacity={0.6}
      strokeWidth={1.5}
      className="fill-card"
    />
  );
};

export const CrewLinks = ({
  layout,
  trips,
  palette,
}: {
  layout: CrewLayout;
  trips: Journey[];
  palette: readonly string[];
}) => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 size-full overflow-visible"
    fill="none"
    strokeLinecap="round"
  >
    {layout.nodes.map(
      (node) =>
        node.parent && (
          <path
            key={node.agent.id}
            data-crew-link=""
            pathLength={1}
            d={branchPath(node.parent, node, layout.wide)}
            stroke={palette[node.branch % palette.length]}
            strokeWidth={1.3}
            opacity=".34"
          />
        ),
    )}
    {layout.nodes.map((node) =>
      node.agent.children?.length ? (
        <BranchJoint key={node.agent.id} node={node} wide={layout.wide} palette={palette} />
      ) : null,
    )}
    {trips.map((trip) => (
      <Transfer key={trip.id} layout={layout} trip={trip} palette={palette} />
    ))}
  </svg>
);

export const CrewGlow = ({
  node,
  trips,
  finish,
}: {
  node: CrewNode;
  trips: Journey[];
  finish: (id: string) => void;
}) => (
  <>
    {trips.map(
      (trip) =>
        trip.to.agent.id === node.agent.id && (
          <span
            key={trip.id}
            aria-hidden="true"
            data-crew-glow=""
            className="pointer-events-none absolute inset-0 opacity-0"
            onAnimationEnd={() => finish(trip.id)}
            style={{
              animationDelay: `calc(${trip.up.length + trip.down.length} * var(--ui-duration-slow))`,
              background: `linear-gradient(to ${trip.down.length ? "bottom" : "top"},var(--crew-color),transparent 75%)`,
              transformOrigin: trip.down.length ? "top" : "bottom",
            }}
          />
        ),
    )}
  </>
);
