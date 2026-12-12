"use client";

/**
 * AgentHandoff 的连接曲线层：ResizeObserver 量出代理卡与交接腿的锚点，
 * 画出圆角折线与流动光点；hover 高亮由外层状态驱动。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useState } from "react";

/** 圆角折线：拐角处用二次贝塞尔平滑过渡，模拟接力交接的曲线连接 */
const roundedPolyline = (points: Array<[number, number]>, radius: number) => {
  if (points.length < 2) return "";
  const first = points[0] as [number, number];
  let d = `M ${first[0]} ${first[1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i] as [number, number];
    const [nx, ny] = points[i + 1] as [number, number];
    const [px, py] = points[i - 1] as [number, number];
    // 入口方向
    const inLen = Math.hypot(x - px, y - py) || 1;
    const r1 = Math.min(radius, inLen / 2);
    const sx = x - ((x - px) / inLen) * r1;
    const sy = y - ((y - py) / inLen) * r1;
    // 出口方向
    const outLen = Math.hypot(nx - x, ny - y) || 1;
    const r2 = Math.min(radius, outLen / 2);
    const ex = x + ((nx - x) / outLen) * r2;
    const ey = y + ((ny - y) / outLen) * r2;
    d += ` L ${sx} ${sy} Q ${x} ${y} ${ex} ${ey}`;
  }
  const last = points[points.length - 1] as [number, number];
  return `${d} L ${last[0]} ${last[1]}`;
};

export interface ConnectorPath {
  key: string;
  legId: string;
  d: string;
  /** 路径末端（交接卡）的锚点，用于光点起点定位 */
  x1: number;
  y1: number;
}

export interface ConnectorMeasure {
  width: number;
  height: number;
  paths: ConnectorPath[];
}

interface AnchorPoint {
  x: number;
  y: number;
}

const measureLegPath = (
  container: HTMLElement,
  rect: DOMRect,
  centers: Map<string, AnchorPoint>,
  legId: string,
): ConnectorPath[] => {
  const el = container.querySelector<HTMLElement>(`[data-handoff-leg="${legId}"]`);
  if (!el) return [];
  const lr = el.getBoundingClientRect();
  const legX = lr.left - rect.left + lr.width / 2;
  const legY = lr.top - rect.top;
  const stem = Math.min(10, Math.max(0, legY));
  const paths: ConnectorPath[] = [];
  (["from", "to"] as const).forEach((side) => {
    const anchor = centers.get(el.dataset[`handoff${side === "from" ? "From" : "To"}`] ?? "");
    if (!anchor) return;
    const d = roundedPolyline(
      [
        [anchor.x, anchor.y],
        [anchor.x, legY - stem],
        [legX, legY - stem],
        [legX, legY],
      ],
      7,
    );
    paths.push({ key: `${legId}:${side}`, legId, d, x1: legX, y1: legY });
  });
  return paths;
};

const measureConnectors = (
  container: HTMLElement,
  agentIds: string[],
  legIds: string[],
): ConnectorMeasure | null => {
  const rect = container.getBoundingClientRect();
  if (rect.width === 0) return null;
  const centers = new Map<string, AnchorPoint>();
  agentIds.forEach((id) => {
    const el = container.querySelector<HTMLElement>(`[data-handoff-agent="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    centers.set(id, { x: r.left - rect.left + r.width / 2, y: r.bottom - rect.top });
  });
  const paths = legIds.flatMap((legId) => measureLegPath(container, rect, centers, legId));
  return { width: rect.width, height: rect.height, paths };
};

/** 连接布局：容器尺寸、代理增删换序或交接腿变化时重算锚点折线 */
export const useConnectorLayout = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  agentsKey: string,
  legIds: string[],
) => {
  const [layout, setLayout] = useState<ConnectorMeasure | null>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const agentIds = agentsKey.split(",").filter(Boolean);
    const measure = () => {
      setLayout(measureConnectors(container, agentIds, legIds));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, agentsKey, legIds]);
  return layout;
};

/** 沿连接路径循环流动的光点（prefers-reduced-motion 下静止在末端） */
const FlowDot = ({ path }: { path: ConnectorPath }) => (
  <span
    aria-hidden="true"
    className="agent-handoff-flow-dot absolute size-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.9)] dark:bg-sky-300"
    style={{
      offsetPath: `path("${path.d}")`,
      animation: "agent-handoff-flow 2.6s linear infinite",
    }}
  />
);

const LEG_STROKE = "stroke-sky-400/45 dark:stroke-sky-400/35";
const LEG_STROKE_ACTIVE = "stroke-sky-500/90 dark:stroke-sky-400/90";

const ConnectorSvgPaths = ({
  layout,
  hoveredLeg,
}: {
  layout: ConnectorMeasure;
  hoveredLeg: string | null;
}) => (
  <svg
    aria-hidden="true"
    data-slot="agent-handoff-connectors"
    className="pointer-events-none absolute inset-0 z-0 overflow-visible"
    width={layout.width}
    height={layout.height}
    viewBox={`0 0 ${layout.width} ${layout.height}`}
  >
    {layout.paths.map((path) => (
      <path
        key={path.key}
        data-leg={path.legId}
        d={path.d}
        fill="none"
        strokeLinecap="round"
        strokeWidth={1.5}
        className={cn(
          "transition-colors duration-200 motion-reduce:transition-none",
          hoveredLeg === path.legId ? LEG_STROKE_ACTIVE : LEG_STROKE,
        )}
      />
    ))}
    {layout.paths.map((path) => (
      <circle
        key={`${path.key}-end`}
        cx={path.x1}
        cy={path.y1}
        r={3}
        className={cn(
          "fill-card transition-colors duration-200 motion-reduce:transition-none",
          hoveredLeg === path.legId
            ? "stroke-sky-500 dark:stroke-sky-400"
            : "stroke-sky-400/70 dark:stroke-sky-400/60",
        )}
        strokeWidth={1.5}
      />
    ))}
  </svg>
);

/** 连接曲线与流动光点两层叠加，布局未量定时不渲染 */
export const HandoffConnectorLayer = ({
  layout,
  hoveredLeg,
}: {
  layout: ConnectorMeasure | null;
  hoveredLeg: string | null;
}) => {
  if (!layout || layout.paths.length === 0) return null;
  return (
    <>
      <ConnectorSvgPaths layout={layout} hoveredLeg={hoveredLeg} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {layout.paths.map((path) => (
          <FlowDot key={`${path.key}-dot`} path={path} />
        ))}
      </div>
    </>
  );
};
