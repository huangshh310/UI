import type { SwimGraphModel, SwimHandoffEdge } from "./handoff-swimlanes.model.js";
import type { SwimTaskKind } from "./handoff-swimlanes.types.js";
import { swimToneStyles } from "./handoff-swimlanes.variants.js";

export interface SwimCanvasMetrics {
  canvasWidth: number;
  canvasHeight: number;
  laneHeight: number;
  colStep: number;
  nodeWidth: number;
  padX: number;
}

function getNodeHalfWidth(kind: SwimTaskKind, nodeWidth: number): number {
  if (kind === "start" || kind === "end") return 10;
  if (kind === "gate") return 17;
  return nodeWidth / 2;
}

export function getNodeCenter(col: number, row: number, metrics: SwimCanvasMetrics) {
  return {
    x: metrics.padX + col * metrics.colStep + metrics.nodeWidth / 2,
    y: row * metrics.laneHeight + metrics.laneHeight / 2,
  };
}

function buildOrthogonalPath(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  channelOffset: number,
): string {
  if (Math.abs(sy - ey) < 1) return `M ${sx} ${sy} L ${ex} ${ey}`;
  const midX = Math.max(sx + 10, Math.min(ex - 10, (sx + ex) / 2 + channelOffset));
  const dirY = ey > sy ? 1 : -1;
  const r = Math.min(6, Math.abs(ey - sy) / 2, Math.abs(midX - sx), Math.abs(ex - midX));
  return [
    `M ${sx} ${sy}`,
    `L ${midX - r} ${sy}`,
    `Q ${midX} ${sy} ${midX} ${sy + dirY * r}`,
    `L ${midX} ${ey - dirY * r}`,
    `Q ${midX} ${ey} ${midX + r} ${ey}`,
    `L ${ex} ${ey}`,
  ].join(" ");
}

function resolveEdgeStroke(edge: SwimHandoffEdge) {
  if (edge.state === "queued" || edge.state === "skipped") {
    return { stroke: "var(--ui-input)", dashed: true, animated: false, opacity: 0.42 };
  }
  if (edge.state === "failed") {
    return { stroke: "var(--ui-destructive)", dashed: false, animated: false, opacity: 0.92 };
  }
  if (edge.state === "waiting") {
    return { stroke: "var(--ui-context-tools)", dashed: false, animated: true, opacity: 0.92 };
  }
  if (edge.state === "active") {
    return {
      stroke: swimToneStyles[edge.toLaneTone].strokeVar,
      dashed: false,
      animated: true,
      opacity: 0.92,
    };
  }
  return { stroke: "var(--ui-muted-foreground)", dashed: false, animated: false, opacity: 0.48 };
}

function computeEdgeGeometry(
  edge: SwimHandoffEdge,
  model: SwimGraphModel,
  metrics: SwimCanvasMetrics,
) {
  const fromNode = model.taskById.get(edge.fromTaskId);
  const toNode = model.taskById.get(edge.toTaskId);
  if (!fromNode || !toNode) return null;
  const fromCenter = getNodeCenter(edge.fromCol, edge.fromRow, metrics);
  const toCenter = getNodeCenter(edge.toCol, edge.toRow, metrics);
  const sx = fromCenter.x + getNodeHalfWidth(fromNode.kind, metrics.nodeWidth) + 2;
  const ex = toCenter.x - getNodeHalfWidth(toNode.kind, metrics.nodeWidth) - 5;
  const path = buildOrthogonalPath(sx, fromCenter.y, ex, toCenter.y, edge.channelOffset);
  return { sx, sy: fromCenter.y, ex, ey: toCenter.y, path };
}

function SwimEdgePath({
  edge,
  model,
  metrics,
}: {
  edge: SwimHandoffEdge;
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
}) {
  const geo = computeEdgeGeometry(edge, model, metrics);
  if (!geo) return null;
  const style = resolveEdgeStroke(edge);
  const arrowPoints = `${geo.ex + 4},${geo.ey} ${geo.ex - 1.5},${geo.ey - 3.2} ${geo.ex - 1.5},${geo.ey + 3.2}`;

  return (
    <g>
      <path
        d={geo.path}
        fill="none"
        stroke={style.stroke}
        strokeWidth={style.animated ? 1.75 : 1.35}
        strokeOpacity={style.opacity}
        strokeDasharray={style.dashed ? "4 4" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {style.animated && (
        <path
          d={geo.path}
          data-slot="swim-edge-flow"
          fill="none"
          stroke="var(--ui-card)"
          strokeOpacity={0.75}
          strokeWidth={2}
          strokeDasharray="6 30"
          strokeLinecap="round"
        />
      )}
      <circle
        cx={geo.sx}
        cy={geo.sy}
        r={2.5}
        fill="var(--ui-card)"
        stroke={style.stroke}
        strokeOpacity={style.opacity}
        strokeWidth={1.25}
      />
      <polygon points={arrowPoints} fill={style.stroke} fillOpacity={style.opacity} />
    </g>
  );
}

export function SwimEdgesSvg({
  model,
  metrics,
}: {
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
}) {
  return (
    <svg
      aria-hidden="true"
      width={metrics.canvasWidth}
      height={metrics.canvasHeight}
      viewBox={`0 0 ${metrics.canvasWidth} ${metrics.canvasHeight}`}
      data-slot="swim-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {model.edges.map((edge) => (
        <SwimEdgePath key={edge.id} edge={edge} model={model} metrics={metrics} />
      ))}
    </svg>
  );
}
