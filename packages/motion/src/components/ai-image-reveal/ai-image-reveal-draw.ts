/**
 * AiImageReveal 的潜空间大气光雾、低频色场采样与胶片微颗粒绘制工具。
 */

const LIGHT_MIST_COLORS = ["#f6f4ef", "#e9e6de", "#dce2ea", "#fdfcf9"];
const DARK_MIST_COLORS = ["#161619", "#23252b", "#2e323c", "#3c404b"];

const readElementPolarity = (el: Element): boolean | null => {
  const theme = el.getAttribute("data-theme");
  if (theme === "dark" || el.classList.contains("dark")) return true;
  if (theme === "light" || el.classList.contains("light")) return false;
  return null;
};

const isDarkScope = (target?: Element | null) => {
  if (typeof document === "undefined") return false;
  const el = target?.closest?.("[data-theme], .dark, .light") ?? document.documentElement;
  const polarity = readElementPolarity(el);
  if (polarity !== null) return polarity;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [220, 224, 232];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const rgbaFromHex = (hex: string, alpha: number) => {
  const [r, g, b] = parseHexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** 预生成轻量 96×96 单色胶片颗粒纹理，避免每帧逐像素运算 */
export const createGrainTile = (): HTMLCanvasElement | null => {
  if (typeof document === "undefined") return null;
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 96;
  const g = tile.getContext("2d");
  if (!g) return null;
  const data = g.createImageData(96, 96);
  const buf = data.data;
  let seed = 1337;
  for (let i = 0; i < buf.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = (seed & 255) > 128 ? 255 : 0;
    buf[i] = v;
    buf[i + 1] = v;
    buf[i + 2] = v;
    buf[i + 3] = 28 + (seed % 34);
  }
  g.putImageData(data, 0, 0);
  return tile;
};

/** 将目标图像采样为柔和低频潜空间色场画布 */
export const createLatentColorField = (
  img: HTMLImageElement,
  w: number,
  h: number,
  density: number,
): HTMLCanvasElement | null => {
  try {
    const grid = Math.max(10, Math.min(28, Math.round(16 * density)));
    const ratio = w / Math.max(1, h);
    const lw = Math.max(8, Math.round(grid * Math.max(1, ratio)));
    const lh = Math.max(8, Math.round(grid / Math.max(1, 1 / ratio)));
    const off = document.createElement("canvas");
    off.width = lw;
    off.height = lh;
    const g = off.getContext("2d");
    if (!g) return null;
    const scale = Math.max(lw / Math.max(1, img.naturalWidth), lh / Math.max(1, img.naturalHeight));
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    g.imageSmoothingEnabled = true;
    g.drawImage(img, (lw - dw) / 2, (lh - dh) / 2, dw, dh);
    return off;
  } catch {
    return null;
  }
};

const drawMistField = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: string[],
  dark: boolean,
) => {
  ctx.fillStyle = dark ? "#141417" : "#f4f3ef";
  ctx.fillRect(0, 0, w, h);

  const pockets = [
    { x: 0.28 + Math.cos(t * 0.48) * 0.16, y: 0.3 + Math.sin(t * 0.42) * 0.14, r: 0.72, i: 1 },
    { x: 0.72 + Math.sin(t * 0.39) * 0.15, y: 0.68 + Math.cos(t * 0.46) * 0.14, r: 0.76, i: 2 },
    {
      x: 0.5 + Math.cos(t * 0.32 + 1.8) * 0.18,
      y: 0.48 + Math.sin(t * 0.36 + 1.1) * 0.18,
      r: 0.64,
      i: 3,
    },
  ];
  const baseR = Math.max(w, h);
  for (const p of pockets) {
    const color = palette[p.i % palette.length] ?? palette[0]!;
    const cx = p.x * w;
    const cy = p.y * h;
    const rad = baseR * p.r;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, rgbaFromHex(color, dark ? 0.65 : 0.78));
    grad.addColorStop(0.55, rgbaFromHex(color, dark ? 0.24 : 0.3));
    grad.addColorStop(1, rgbaFromHex(color, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
};

const drawGrainLayer = (
  ctx: CanvasRenderingContext2D,
  grain: HTMLCanvasElement | null,
  w: number,
  h: number,
  t: number,
  alpha: number,
) => {
  if (!grain || alpha <= 0.01) return;
  const pattern = ctx.createPattern(grain, "repeat");
  if (!pattern) return;
  const tick = Math.floor(t * 14);
  const ox = (tick * 29) % 96;
  const oy = (tick * 47) % 96;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(ox, oy, w + 96, h + 96);
  ctx.restore();
};

export const drawDiffusionFrame = (
  ctx: CanvasRenderingContext2D,
  latentImg: HTMLCanvasElement | null,
  grain: HTMLCanvasElement | null,
  opts: { w: number; h: number; t: number; progress: number; colors?: string[] },
) => {
  const { w, h, t, progress, colors } = opts;
  const dark = isDarkScope(ctx.canvas);
  const palette = colors?.length ? colors : dark ? DARK_MIST_COLORS : LIGHT_MIST_COLORS;
  drawMistField(ctx, w, h, t, palette, dark);

  if (latentImg && progress > 0) {
    const ease = 1 - Math.pow(1 - Math.min(1, progress), 2.4);
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(latentImg, 0, 0, w, h);
    ctx.restore();
  }

  const grainAlpha = (dark ? 0.24 : 0.16) * (1 - progress * 0.65);
  drawGrainLayer(ctx, grain, w, h, t, grainAlpha);
};
