/**
 * EmojiField 的 Canvas 2D 正交球面投影（screenDist = R·sin(θ), r = r0·cos(θ)）、命中测试与主题绘制。
 */
import type { EfFieldNode } from "./emoji-field.model.js";

export interface EfCanvasPalette {
  surface: string;
  disc: string;
  discHover: string;
  ink: string;
  inkInvert: string;
  shadow: string;
}

export interface EfProjectedNode {
  node: EfFieldNode;
  sx: number;
  sy: number;
  radius: number;
  alpha: number;
  isCenter: boolean;
  isHovered: boolean;
}

const LIGHT_FALLBACK: EfCanvasPalette = {
  surface: "#ffffff",
  disc: "#f2f3f6",
  discHover: "#e7e9ef",
  ink: "#12141a",
  inkInvert: "#ffffff",
  shadow: "rgba(18, 20, 26, 0.16)",
};

const DARK_FALLBACK: EfCanvasPalette = {
  surface: "#121318",
  disc: "#22242c",
  discHover: "#2d303b",
  ink: "#f5f6f8",
  inkInvert: "#111216",
  shadow: "rgba(0, 0, 0, 0.5)",
};

const isDarkTheme = (): boolean =>
  typeof document !== "undefined" &&
  (document.documentElement.getAttribute("data-theme") === "dark" ||
    document.documentElement.classList.contains("dark"));

export const readEfCanvasPalette = (el: HTMLElement | null): EfCanvasPalette => {
  const dark = isDarkTheme();
  const fallback = dark ? DARK_FALLBACK : LIGHT_FALLBACK;
  if (!el || typeof window === "undefined") return fallback;
  const style = window.getComputedStyle(el);
  return {
    surface: style.getPropertyValue("--ui-card").trim() || fallback.surface,
    disc: style.getPropertyValue("--ui-muted").trim() || fallback.disc,
    discHover: style.getPropertyValue("--ui-accent").trim() || fallback.discHover,
    ink: style.getPropertyValue("--ui-foreground").trim() || fallback.ink,
    inkInvert: style.getPropertyValue("--ui-background").trim() || fallback.inkInvert,
    shadow: fallback.shadow,
  };
};

const MAX_THETA = Math.PI / 2 - 0.04;

export const projectEfNodes = ({
  nodes,
  camX,
  camY,
  width,
  height,
  centerKey,
  hoverKey,
}: {
  nodes: EfFieldNode[];
  camX: number;
  camY: number;
  width: number;
  height: number;
  centerKey: string | null;
  hoverKey: string | null;
}): EfProjectedNode[] => {
  const cx = width / 2;
  const cy = height / 2;
  const sphereR = Math.max(112, Math.min(width, height) * 0.465);
  const projected: EfProjectedNode[] = [];

  for (const node of nodes) {
    const dx = node.x - camX;
    const dy = node.y - camY;
    const dist = Math.hypot(dx, dy);
    const theta = dist / sphereR;
    if (theta >= MAX_THETA) continue;

    const screenDist = dist > 0.001 ? sphereR * Math.sin(theta) : 0;
    const ratio = dist > 0.001 ? screenDist / dist : 0;
    const cosT = Math.cos(theta);

    const isCenter = node.key === centerKey && dist < 30;
    const isHovered = !isCenter && node.key === hoverKey;
    const baseR = (isCenter ? 23.8 : 21.8) * Math.pow(cosT, 0.92);
    const radius = Math.max(2, isHovered ? baseR * 1.05 : baseR);
    const norm = theta / MAX_THETA;
    const alpha = norm < 0.72 ? 1 : Math.max(0, 1 - (norm - 0.72) / 0.28);

    projected.push({
      node,
      sx: cx + dx * ratio,
      sy: cy + dy * ratio,
      radius,
      alpha,
      isCenter,
      isHovered,
    });
  }
  return projected;
};

const drawSingleDisc = (
  ctx: CanvasRenderingContext2D,
  item: EfProjectedNode,
  palette: EfCanvasPalette,
) => {
  ctx.save();
  ctx.globalAlpha = item.alpha;
  ctx.beginPath();
  ctx.arc(item.sx, item.sy, item.radius, 0, Math.PI * 2);
  if (item.isCenter) {
    ctx.shadowColor = palette.shadow;
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = palette.ink;
    ctx.fill();
    ctx.shadowColor = "transparent";
  } else {
    ctx.fillStyle = item.isHovered ? palette.discHover : palette.disc;
    ctx.fill();
  }

  if (item.radius >= 8.5) {
    const fontSize = Math.round(item.radius * (item.node.glyph.monochrome ? 1.02 : 1.15));
    ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = item.isCenter ? palette.inkInvert : palette.ink;
    ctx.fillText(item.node.glyph.char, item.sx, item.sy + (item.node.glyph.monochrome ? 0.5 : 1));
  }
  ctx.restore();
};

const syncCanvasSize = (canvas: HTMLCanvasElement) => {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || canvas.width || 540));
  const height = Math.max(1, Math.round(rect.height || canvas.height || 360));
  const dpr = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
  const pixelW = Math.round(width * dpr);
  const pixelH = Math.round(height * dpr);
  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW;
    canvas.height = pixelH;
  }
  return { width, height, dpr };
};

export const drawEfField = ({
  canvas,
  nodes,
  camX,
  camY,
  centerKey,
  hoverKey,
  palette,
}: {
  canvas: HTMLCanvasElement;
  nodes: EfFieldNode[];
  camX: number;
  camY: number;
  centerKey: string | null;
  hoverKey: string | null;
  palette: EfCanvasPalette;
}): EfProjectedNode[] => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];

  const { width, height, dpr } = syncCanvasSize(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const projected = projectEfNodes({ nodes, camX, camY, width, height, centerKey, hoverKey });
  for (const item of projected) {
    if (!item.isCenter) drawSingleDisc(ctx, item, palette);
  }
  const centerItem = projected.find((item) => item.isCenter);
  if (centerItem) drawSingleDisc(ctx, centerItem, palette);
  return projected;
};

export const hitTestEfNode = (
  projected: EfProjectedNode[],
  localX: number,
  localY: number,
): EfProjectedNode | null => {
  let best: EfProjectedNode | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const item of projected) {
    const dist = Math.hypot(localX - item.sx, localY - item.sy);
    if (dist <= Math.max(14, item.radius + 4) && dist < bestDist) {
      bestDist = dist;
      best = item;
    }
  }
  return best;
};
