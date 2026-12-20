import { Sparkle, Sparkles } from "lucide-react";
import type { TurnCelebrationStep } from "./turn-celebration.types.js";
import {
  constellationLayout,
  edgeDelay,
  type ConstellationLayout,
  type ConstellationPoint,
} from "./turn-celebration-choreography.js";
import {
  TC_EDGE_DRAW_MS,
  TC_HUB_MS,
  TC_NODE_POP_MS,
  turnCelebrationLabelVariants,
  turnCelebrationListVariants,
  turnCelebrationStepVariants,
} from "./turn-celebration.variants.js";

const position = ({ x, y }: ConstellationPoint) => ({ left: `${x}%`, top: `${(y / 44) * 100}%` });

const Edge = ({
  edge,
  delay,
  playing,
}: {
  edge: ConstellationLayout["edges"][number];
  delay: number;
  playing: boolean;
}) => {
  const { from, to } = edge;
  const x = to.x * 4;
  const y = to.y * 3;
  const d = `M${from.x * 4} ${from.y * 3} C${(from.x + to.x) * 2} ${from.y * 3} ${x} ${y - 42} ${x} ${y}`;
  const timing = `${TC_EDGE_DRAW_MS}ms cubic-bezier(.45,0,.25,1) ${delay}ms both`;
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <path d={d} strokeOpacity={0.13} strokeWidth={1.5} />
      <path
        data-slot="turn-celebration-edge"
        d={d}
        pathLength={1}
        strokeDasharray="1"
        strokeOpacity={0.55}
        strokeWidth={1.5}
        style={playing ? { animation: `mtc-edge-draw ${timing}` } : undefined}
      />
      {playing && (
        <path
          data-slot="turn-celebration-edge-pulse"
          d={d}
          pathLength={1}
          strokeDasharray="0.12 1"
          strokeWidth={3}
          style={{ animation: `mtc-edge-pulse ${timing}` }}
        />
      )}
    </g>
  );
};

const Star = ({
  point,
  hub,
  delay,
  playing,
}: {
  point: ConstellationPoint;
  hub: boolean;
  delay: number;
  playing: boolean;
}) => {
  const timing = `${TC_NODE_POP_MS}ms ease-out ${delay}ms both`;
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" style={position(point)}>
      {playing && (
        <span
          className="absolute inset-0 rounded-full border border-solid border-current"
          style={{ animation: `mtc-ring ${timing}` }}
        />
      )}
      <span
        data-slot={hub ? "turn-celebration-hub" : "turn-celebration-node"}
        className={
          hub
            ? "flex size-11 items-center justify-center rounded-full border border-solid border-card bg-signal text-signal-foreground shadow-md ring-6 ring-info/10"
            : "flex size-5 items-center justify-center rounded-full bg-card ring-4 ring-info/10"
        }
        style={playing ? { animation: `mtc-node ${timing}` } : undefined}
      >
        {hub ? (
          <Sparkles className="size-5 fill-current" />
        ) : (
          <Sparkle className="size-3.5 fill-current" />
        )}
      </span>
    </span>
  );
};

interface SkyProps {
  layout: ConstellationLayout;
  offset: number;
  playing: boolean;
}

const Sky = ({ layout, offset, playing }: SkyProps) => (
  <div aria-hidden="true" className="pointer-events-none relative">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_50%_at_50%_50%,var(--ui-info),transparent)] opacity-10" />
    <svg
      data-slot="turn-celebration-network"
      aria-hidden="true"
      className="relative block w-full"
      width="100%"
      height="132"
      viewBox="0 0 400 132"
      preserveAspectRatio="none"
    >
      {layout.edges.map((edge, i) => (
        <Edge key={i} edge={edge} delay={edgeDelay(offset + i)} playing={playing} />
      ))}
    </svg>
    <StarField layout={layout} offset={offset} playing={playing} />
    <Star
      point={layout.hub}
      hub
      playing={playing}
      delay={TC_HUB_MS + edgeDelay(offset) - edgeDelay(0)}
    />
    {layout.nodes.map((node, i) => (
      <Star
        key={i}
        point={node}
        hub={false}
        playing={playing}
        delay={edgeDelay(offset + i) + TC_EDGE_DRAW_MS - 100}
      />
    ))}
  </div>
);

const StarField = ({ layout, offset, playing }: SkyProps) => (
  <span data-slot="turn-celebration-particles" aria-hidden="true" className="absolute inset-0">
    {layout.sparkles.map((spark, i) => (
      <span key={i} className="absolute" style={position(spark)}>
        <span className="absolute size-0.5 rounded-full bg-current opacity-40" />
        {playing && (
          <Sparkle
            data-slot="turn-celebration-sparkle"
            className="absolute -translate-x-1/2 -translate-y-1/2 fill-current"
            size={spark.size}
            style={{
              animation: `mtc-sparkle ${spark.durationMs}ms ease-in-out ${spark.delayMs + edgeDelay(offset) - edgeDelay(0)}ms both`,
            }}
          />
        )}
      </span>
    ))}
  </span>
);

interface ConstellationViewProps {
  steps: TurnCelebrationStep[];
  playing: boolean;
  seed: string;
  listLabel: string;
}

export const ConstellationView = ({ steps, playing, seed, listLabel }: ConstellationViewProps) => {
  if (steps.length === 0) return null;
  const rows = Math.ceil(steps.length / 5);
  const columns = Math.ceil(steps.length / rows);
  return Array.from({ length: rows }, (_, row) => {
    const offset = row * columns;
    const count = Math.min(columns, steps.length - offset);
    const layout = constellationLayout(count, `${seed}:${row}`);
    return (
      <div key={row}>
        <Sky layout={layout} offset={offset} playing={playing} />
        <ol
          aria-label={listLabel}
          data-slot="turn-celebration-list"
          start={offset + 1}
          className={turnCelebrationListVariants()}
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {steps.slice(offset, offset + count).map((step) => (
            <li
              key={step.id}
              data-slot="turn-celebration-step"
              className={turnCelebrationStepVariants()}
            >
              <span className={turnCelebrationLabelVariants()}>{step.label}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  });
};
