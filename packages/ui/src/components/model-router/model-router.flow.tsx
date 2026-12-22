"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { buildRoutePath, resolveModelColor } from "./model-router.logic.js";
import {
  createStreakEngine,
  type FlowTrackDescriptor,
  type StreakEngineHandle,
} from "./model-router.streaks.js";
import type { RouterModel } from "./model-router.types.js";

interface RouterFlowProps {
  models: readonly RouterModel[];
  exactShares: Record<string, number>;
  palette: readonly string[];
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

export function RouterModelLogo({ model, color }: { model: RouterModel; color: string }) {
  if (model.logo !== undefined) {
    return (
      <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center">
        {model.logo}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-semibold text-white"
      style={{ backgroundColor: color }}
    >
      {model.name.trim().charAt(0).toUpperCase() || "M"}
    </span>
  );
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(444);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  return width;
}

function computeFlowMetrics(width: number, count: number) {
  const rowStep = 30;
  const padY = 24;
  const spanY = Math.max(0, count - 1) * rowStep;
  const height = Math.max(92, padY * 2 + spanY);
  const midY = Math.round(height / 2);
  const labelWidth = Math.min(width < 360 ? 124 : 158, Math.max(84, Math.floor(width * 0.48)));
  const startX = 5;
  const endX = Math.max(startX + 60, width - labelWidth - 12);
  const splitX = startX + Math.round((endX - startX) * 0.26);
  return { rowStep, padY, height, midY, labelWidth, startX, endX, splitX };
}

function measureTrackLength(pathEl: SVGPathElement | undefined, fallback: number): number {
  if (!pathEl || typeof pathEl.getTotalLength !== "function") return fallback;
  const measured = pathEl.getTotalLength();
  return Number.isFinite(measured) && measured > 0 ? measured : fallback;
}

function FlowRoutePaths(props: {
  model: RouterModel;
  index: number;
  palette: readonly string[];
  share: number;
  path: string;
  endX: number;
  targetY: number;
  active: boolean;
  onLineNode: (node: SVGPathElement | null) => void;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const {
    model,
    index,
    palette,
    share,
    path,
    endX,
    targetY,
    active,
    onLineNode,
    onEnter,
    onLeave,
  } = props;
  const color = resolveModelColor(model, index, palette);
  const bandWidth = Number(Math.max(2, 2 + (share / 100) * 16).toFixed(2));
  const routeStyle = { "--mr-c": color } as CSSProperties;

  return (
    <g
      data-slot="model-router-route"
      data-on={active ? "true" : undefined}
      style={routeStyle}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      className="cursor-pointer"
    >
      <path d={path} fill="none" stroke="transparent" strokeWidth={18} />
      <path data-slot="model-router-band" d={path} style={{ strokeWidth: bandWidth }} />
      <path ref={onLineNode} data-slot="model-router-line" d={path} />
      <circle data-slot="model-router-end" cx={endX} cy={targetY} r={3.5} />
    </g>
  );
}

function FlowModelLabels(props: {
  models: readonly RouterModel[];
  palette: readonly string[];
  metrics: ReturnType<typeof computeFlowMetrics>;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}) {
  const { models, palette, metrics, hoveredId, onHoverChange } = props;
  return (
    <>
      {models.map((model, index) => {
        const targetY = models.length === 1 ? metrics.midY : metrics.padY + index * metrics.rowStep;
        const color = resolveModelColor(model, index, palette);
        return (
          <div
            key={model.id}
            data-slot="model-router-label"
            data-on={hoveredId === model.id ? "true" : undefined}
            onPointerEnter={() => onHoverChange(model.id)}
            onPointerLeave={() => onHoverChange(null)}
            style={{
              position: "absolute",
              top: `${targetY}px`,
              left: `${metrics.endX + 12}px`,
              width: `${metrics.labelWidth}px`,
              transform: "translateY(-50%)",
            }}
            title={model.provider ? `${model.name} · ${model.provider}` : model.name}
            className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-foreground transition-opacity duration-(--ui-duration-normal)"
          >
            <RouterModelLogo model={model} color={color} />
            <span className="truncate">{model.name}</span>
          </div>
        );
      })}
    </>
  );
}

function buildFlowTracks(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
  palette: readonly string[],
  m: ReturnType<typeof computeFlowMetrics>,
  lineNodes: Record<string, SVGPathElement | undefined>,
): FlowTrackDescriptor[] {
  return models.map((model, index) => {
    const targetY = models.length === 1 ? m.midY : m.padY + index * m.rowStep;
    const d = buildRoutePath(m.startX, m.midY, m.splitX, m.endX, targetY);
    const fallback = Math.hypot(m.endX - m.startX, targetY - m.midY) + 12;
    return {
      id: model.id,
      d,
      color: resolveModelColor(model, index, palette),
      share: exactShares[model.id] ?? 0,
      length: measureTrackLength(lineNodes[model.id], fallback),
    };
  });
}

function useFlowStreakEngine(
  streakLayerRef: React.RefObject<SVGGElement | null>,
  lineRefs: React.RefObject<Record<string, SVGPathElement | undefined>>,
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
  palette: readonly string[],
  width: number,
  hoveredId: string | null,
) {
  const engineRef = useRef<StreakEngineHandle | null>(null);

  useEffect(() => {
    const layer = streakLayerRef.current;
    if (!layer) return;
    const metrics = computeFlowMetrics(width, models.length);
    const tracks = buildFlowTracks(models, exactShares, palette, metrics, lineRefs.current);
    if (!engineRef.current) {
      engineRef.current = createStreakEngine(layer, tracks);
    } else {
      engineRef.current.updateTracks(tracks);
    }
  }, [streakLayerRef, lineRefs, models, exactShares, palette, width]);

  useEffect(() => {
    engineRef.current?.setHovered(hoveredId);
  }, [hoveredId]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);
}

export function RouterFlowDiagram(props: RouterFlowProps) {
  const { models, exactShares, palette, hoveredId, onHoverChange } = props;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const streakLayerRef = useRef<SVGGElement | null>(null);
  const lineRefs = useRef<Record<string, SVGPathElement | undefined>>({});
  const width = useContainerWidth(wrapRef);
  const m = computeFlowMetrics(width, models.length);

  useFlowStreakEngine(streakLayerRef, lineRefs, models, exactShares, palette, width, hoveredId);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      data-slot="model-router-flow"
      data-hover={hoveredId ? "true" : undefined}
    >
      <svg viewBox={`0 0 ${width} ${m.height}`} height={m.height}>
        {models.map((model, index) => {
          const targetY = models.length === 1 ? m.midY : m.padY + index * m.rowStep;
          return (
            <FlowRoutePaths
              key={model.id}
              model={model}
              index={index}
              palette={palette}
              share={exactShares[model.id] ?? 0}
              path={buildRoutePath(m.startX, m.midY, m.splitX, m.endX, targetY)}
              endX={m.endX}
              targetY={targetY}
              active={hoveredId === model.id}
              onLineNode={(node) => {
                lineRefs.current[model.id] = node ?? undefined;
              }}
              onEnter={() => onHoverChange(model.id)}
              onLeave={() => onHoverChange(null)}
            />
          );
        })}
        <g ref={streakLayerRef} />
        <circle data-slot="model-router-port" cx={m.startX} cy={m.midY} r={3.5} />
      </svg>
      <FlowModelLabels
        models={models}
        palette={palette}
        metrics={m}
        hoveredId={hoveredId}
        onHoverChange={onHoverChange}
      />
    </div>
  );
}
