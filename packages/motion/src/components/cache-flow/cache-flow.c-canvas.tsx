import { cn } from "@matt-ui/utils";
import { useEffect, useMemo, useRef } from "react";
import type { CacheFlowNode, CacheFlowRibbon } from "./cache-flow.types.js";
import {
  CACHE_FLOW_HEIGHT,
  CACHE_FLOW_WIDTH,
  cacheFlowTagClass,
  cacheFlowTooltipClass,
  cubicAt,
  readCssRgb,
} from "./cache-flow.variants.js";

const CELL = 2.6;
const STEP = 5.5;
const BLUE_STEPS = [0.24, 0.56, 0.92] as const;
const RED_STEPS = [0.24, 0.5, 0.78, 0.96] as const;

interface GridCell {
  x: number;
  y: number;
  t: number;
  ribbonIndex: number;
}

interface PaletteRgb {
  blue: string;
  red: string;
  muted: string;
}

const isDimmedNode = (n: CacheFlowNode, focusId: string | null) =>
  focusId !== null && n.col === 0 && n.sourceId !== focusId;

function sampleRibbonCells(ribbons: readonly CacheFlowRibbon[]): GridCell[] {
  const out: GridCell[] = [];
  ribbons.forEach((r, ribbonIndex) => {
    const seen = new Set<number>();
    const halfW = r.tone === "error" ? 0 : Math.max(0, r.width / 2 - 1);
    const steps = Math.max(20, Math.ceil((r.x1 - r.x0) / 3));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const gx = Math.round(cubicAt(r.x0, r.cpx0, r.cpx1, r.x1, t) / STEP) * STEP;
      const cy = cubicAt(r.y0, r.y0, r.y1, r.y1, t);
      const yMin = Math.round((cy - halfW) / STEP) * STEP;
      const yMax = Math.round((cy + halfW) / STEP) * STEP;
      for (let gy = yMin; gy <= yMax; gy += STEP) {
        if (gy < 0 || gy > CACHE_FLOW_HEIGHT - CELL) continue;
        const key = Math.round(gx) * 1000 + Math.round(gy);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ x: gx, y: gy, t, ribbonIndex });
      }
    }
  });
  return out;
}

function pulseLevel(t: number, head: number, levels: readonly number[]): number {
  const dist = head >= t ? head - t : head - t + 1;
  if (dist > 0.11) return 0;
  return levels[Math.min(levels.length - 1, Math.floor((1 - dist / 0.11) * levels.length))] ?? 0;
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  c: GridCell,
  r: CacheFlowRibbon,
  palette: PaletteRgb,
  dimmed: boolean,
  sec: number,
) {
  const isErr = r.tone === "error";
  const baseAlpha = isErr ? (dimmed ? 0.08 : 0.24) : dimmed ? 0.025 : 0.055;
  ctx.fillStyle = `rgba(${isErr ? palette.red : palette.muted}, ${baseAlpha})`;
  ctx.fillRect(c.x, c.y, CELL, CELL);
  const speed = isErr ? 0.26 : 0.18 + (Math.round(c.y) % 3) * 0.035;
  const head = (sec * speed + ((Math.round(c.y * 7) * 0.173 + c.ribbonIndex * 0.29) % 1)) % 1;
  const steps = isErr ? RED_STEPS : BLUE_STEPS;
  const alpha = Math.max(pulseLevel(c.t, head, steps), pulseLevel(c.t, (head + 0.5) % 1, steps));
  if (alpha <= 0) return;
  ctx.fillStyle = `rgba(${isErr ? palette.red : palette.blue}, ${dimmed ? alpha * 0.18 : alpha})`;
  ctx.fillRect(c.x, c.y, CELL, CELL);
}

function drawPixelFlow(
  ctx: CanvasRenderingContext2D,
  cells: readonly GridCell[],
  ribbons: readonly CacheFlowRibbon[],
  palette: PaletteRgb,
  focusSourceId: string | null,
  nowMs: number,
) {
  ctx.clearRect(0, 0, CACHE_FLOW_WIDTH, CACHE_FLOW_HEIGHT);
  const sec = nowMs / 1000;
  for (const c of cells) {
    const r = ribbons[c.ribbonIndex];
    if (!r) continue;
    drawCell(ctx, c, r, palette, focusSourceId !== null && r.sourceId !== focusSourceId, sec);
  }
}

function mountPixelCanvas(
  canvas: HTMLCanvasElement,
  cells: readonly GridCell[],
  ribbons: readonly CacheFlowRibbon[],
  focusSourceId: string | null,
  reducedMotion: boolean,
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  [canvas.width, canvas.height] = [CACHE_FLOW_WIDTH * dpr, CACHE_FLOW_HEIGHT * dpr];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const css = getComputedStyle(canvas);
  const palette: PaletteRgb = {
    blue: readCssRgb(css, "--ui-palette-blue", "1, 144, 254"),
    red: readCssRgb(css, "--ui-destructive", "170, 36, 5"),
    muted: readCssRgb(css, "--ui-foreground", "23, 23, 23"),
  };
  let [inView, rafId] = [true, 0];
  const tick = (ts: number) => {
    if (!inView || document.visibilityState === "hidden") {
      rafId = 0;
      return;
    }
    drawPixelFlow(ctx, cells, ribbons, palette, focusSourceId, ts);
    rafId = window.requestAnimationFrame(tick);
  };
  const resume = () => {
    if (reducedMotion || rafId !== 0 || !inView || document.visibilityState === "hidden") return;
    rafId = window.requestAnimationFrame(tick);
  };
  drawPixelFlow(ctx, cells, ribbons, palette, focusSourceId, 1200);
  resume();
  const obs =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((es) => {
          inView = es.some((e) => e.isIntersecting);
          resume();
        })
      : null;
  obs?.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  return () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    obs?.disconnect();
    document.removeEventListener("visibilitychange", resume);
  };
}

function getTagStyle(n: CacheFlowNode) {
  const top = n.align === "top";
  const x = top ? n.x : n.align === "left" ? n.x - 10 : n.x + 10;
  const y = top ? Math.max(4, n.y - 6) : n.y + n.height / 2;
  const tr = top
    ? "translate(-50%, -100%)"
    : n.align === "left"
      ? "translate(-100%, -50%)"
      : "translate(0, -50%)";
  return {
    left: `${(x / CACHE_FLOW_WIDTH) * 100}%`,
    top: `${(y / CACHE_FLOW_HEIGHT) * 100}%`,
    transform: tr,
  };
}

interface CacheRibbonTooltipProps {
  ribbon: CacheFlowRibbon;
}

function CacheRibbonTooltip({ ribbon }: CacheRibbonTooltipProps) {
  const left = Math.min(78, Math.max(22, (ribbon.centerX / CACHE_FLOW_WIDTH) * 100));
  const nearTop = ribbon.centerY < 76;
  const top = ((ribbon.centerY + (nearTop ? 14 : -12)) / CACHE_FLOW_HEIGHT) * 100;
  const transform = nearTop ? "translate(-50%, 0)" : "translate(-50%, -100%)";
  return (
    <div
      data-cfl-tooltip=""
      style={{ left: `${left}%`, top: `${top}%`, transform }}
      className={cacheFlowTooltipClass}
    >
      <span className="font-medium text-foreground">{ribbon.tooltip[0]}</span>
      <span className="font-semibold text-foreground tabular-nums">{ribbon.tooltip[1]}</span>
      <span className="text-[11px] text-muted-foreground">{ribbon.tooltip[2]}</span>
    </div>
  );
}

export interface CacheFlowPlotProps {
  nodes: readonly CacheFlowNode[];
  ribbons: readonly CacheFlowRibbon[];
  focusSourceId: string | null;
  hoveredRibbon: CacheFlowRibbon | null;
  reducedMotion: boolean;
  chartAriaLabel: string;
  onHoverRibbon: (ribbon: CacheFlowRibbon | null) => void;
}

function CacheSvgLayer(p: Omit<CacheFlowPlotProps, "hoveredRibbon" | "reducedMotion">) {
  return (
    <svg
      viewBox={`0 0 ${CACHE_FLOW_WIDTH} ${CACHE_FLOW_HEIGHT}`}
      preserveAspectRatio="none"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label={p.chartAriaLabel}
      className="absolute inset-0 size-full overflow-visible"
    >
      {p.nodes.map((n) => (
        <rect
          key={n.id}
          data-cfl-bar={n.id}
          x={n.x - 1.5}
          y={n.y}
          width={3}
          height={n.height}
          rx={1.5}
          fill={n.tone === "error" ? "var(--ui-destructive)" : "var(--ui-palette-blue)"}
          className={cn(
            "transition-opacity duration-200",
            isDimmedNode(n, p.focusSourceId) && "opacity-25",
          )}
        />
      ))}
      {p.ribbons.map((r) => (
        <path
          key={r.id}
          data-cfl-ribbon={r.id}
          data-source-id={r.sourceId}
          d={r.path}
          fill="none"
          stroke="transparent"
          strokeWidth={Math.max(8, r.width)}
          className="cursor-pointer"
          onMouseEnter={() => p.onHoverRibbon(r)}
          onMouseLeave={() => p.onHoverRibbon(null)}
        />
      ))}
    </svg>
  );
}

export function CacheFlowPlot(p: CacheFlowPlotProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cells = useMemo(() => sampleRibbonCells(p.ribbons), [p.ribbons]);

  useEffect(() => {
    // JSDOM 未实现 Canvas 2D 上下文，直接跳过避免测试输出警告
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
    if (!canvasRef.current) return;
    return mountPixelCanvas(canvasRef.current, cells, p.ribbons, p.focusSourceId, p.reducedMotion);
  }, [cells, p.ribbons, p.focusSourceId, p.reducedMotion]);

  return (
    <div className="relative aspect-[740/240] min-h-[210px] w-full select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <CacheSvgLayer
        nodes={p.nodes}
        ribbons={p.ribbons}
        focusSourceId={p.focusSourceId}
        chartAriaLabel={p.chartAriaLabel}
        onHoverRibbon={p.onHoverRibbon}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {p.nodes.map((n) => (
          <span
            key={n.id}
            style={getTagStyle(n)}
            className={cn("absolute", cacheFlowTagClass(n.tone, isDimmedNode(n, p.focusSourceId)))}
          >
            {n.logo ? <span className="inline-flex shrink-0">{n.logo}</span> : null}
            <span>{n.label}</span>
          </span>
        ))}
      </div>
      {p.hoveredRibbon ? <CacheRibbonTooltip ribbon={p.hoveredRibbon} /> : null}
    </div>
  );
}
