// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiImageReveal：C 端 AI 图像生成显影组件，
 * 呈现潜空间大气光雾等待、低频色场凝聚、羽化渐进光学合焦与美术馆级磨砂画框。
 */

import { cn } from "@/lib/utils";
import { RotateCcw } from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  forwardRef,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const REVEAL_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** 电影级平滑缓出曲线，模拟镜头合焦与渐进显影 */
export const REVEAL_EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const REVEAL_SHELL_VARIANT: Record<AiImageRevealVariant, string> = {
  default: "group",
  framed:
    "group rounded-[22px] border border-solid border-border/90 bg-card p-2.5 shadow-[0_10px_30px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-card dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.6)]",
  glass:
    "group rounded-[22px] border border-solid border-foreground/[0.08] bg-card/70 p-2.5 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.035] dark:shadow-[0_12px_32px_-14px_rgba(0,0,0,0.58)]",
};

export const REVEAL_STAGE_RADIUS: Record<AiImageRevealRadius, string> = {
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-[16px]",
};

/** 成图上的通透磨砂暗色胶囊：克制不抢画面，同时在明暗摄影作品上均保持高对比度 */
export const REVEAL_MEDIA_CHIP =
  "border border-solid border-white/18 bg-neutral-950/52 text-white shadow-[0_2px_10px_-2px_rgba(0,0,0,0.28)] backdrop-blur-md";

/** 等待态画布内的柔和毛玻璃微标 */
export const REVEAL_WAIT_CHIP =
  "border border-solid border-black/[0.07] bg-white/78 text-neutral-700 shadow-[0_1px_4px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-neutral-200";
export type AiImageRevealPhase = "idle" | "gather" | "refine" | "done" | "error";

export type AiImageRevealVariant = "default" | "framed" | "glass";

export type AiImageRevealRadius = "md" | "lg" | "xl";

export interface AiImageRevealHandle {
  /** 重新播放当前图像的粒子聚拢与降噪显影序列 */
  replay: () => void;
}

export interface AiImageRevealProps extends Omit<ComponentProps<"figure">, "children"> {
  /** 生成完成的目标图片地址；留空时保持粒子云等待态 */
  src?: string | null;
  /** 图片替代描述文本 */
  alt: string;
  /** 强制处于生成等待态（默认在 src 为空时自动等待） */
  generating?: boolean;
  /** 展示变体：default 极简画框、framed 画廊相框卡、glass 毛玻璃悬浮框，默认 default */
  variant?: AiImageRevealVariant;
  /** 画幅圆角等级，默认 lg */
  radius?: AiImageRevealRadius;
  /** 可选左上角毛玻璃角标（如分辨率或模型标识） */
  badge?: string;
  /** 显影完成后是否在右上角提供内联重播按钮，默认 false */
  showReplayButton?: boolean;
  /** 显影完成后悬浮于右下角的自定义操作槽（如下载、放大） */
  actions?: ReactNode;
  /** 画幅宽高比（宽 / 高），默认 1（正方形） */
  aspectRatio?: number;
  /** 展示在画幅下方的提示词说明 */
  prompt?: string;
  /** 等待态状态胶囊文案（默认「正在生成图像…」） */
  generatingLabel?: string;
  /** 等待态粒子云调色板（#rrggbb 数组），留空时自动匹配当前明暗主题 */
  colors?: string[];
  /** 粒子密度倍率（0.4 – 2），越大马赛克越精细，默认 1 */
  density?: number;
  /** 完整粒子聚拢至高清显影时长（秒），默认 2.8 */
  duration?: number;
  crossOrigin?: "anonymous" | "use-credentials" | "";
  onReveal?: () => void;
  onImageError?: () => void;
}
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface RevealEngineState {
  mode: "idle" | "gather" | "hold";
  gatherStart: number;
  refined: boolean;
  latentImg: HTMLCanvasElement | null;
  kick: () => void;
  halt?: () => void;
}

const useRevealBoxSize = (ref: React.RefObject<HTMLDivElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w && h) setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    sync();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
};

interface CanvasLoopOptions {
  w: number;
  h: number;
  colors?: string[];
  durationRef: React.RefObject<number>;
  onRefine: () => void;
}

const advanceGatherProgress = (
  eng: RevealEngineState,
  now: number,
  duration: number,
  onRefine: () => void,
  stop: () => void,
): number => {
  if (eng.mode !== "gather") return 0;
  if (eng.gatherStart < 0) eng.gatherStart = now;
  const dur = Math.max(0.45, duration * 0.36);
  const progress = Math.min(1, (now - eng.gatherStart) / 1000 / dur);
  if (!eng.refined && progress >= 0.82) {
    eng.refined = true;
    onRefine();
  }
  if (progress >= 1) {
    eng.mode = "hold";
    stop();
  }
  return progress;
};

const runCanvasLoop = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  eng: RevealEngineState,
  opts: CanvasLoopOptions,
) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(opts.w * dpr);
  canvas.height = Math.round(opts.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const grain = createGrainTile();

  let raf = 0;
  let last = performance.now();
  let t = 0;
  const stop = () => {
    window.cancelAnimationFrame(raf);
    raf = 0;
  };
  const frame = (now: number) => {
    raf = window.requestAnimationFrame(frame);
    t += Math.min(0.05, (now - last) / 1000);
    last = now;
    const progress = advanceGatherProgress(eng, now, opts.durationRef.current, opts.onRefine, stop);
    drawDiffusionFrame(ctx, eng.latentImg, grain, {
      w: opts.w,
      h: opts.h,
      t,
      progress,
      colors: opts.colors,
    });
  };
  const start = () => {
    if (raf || eng.mode === "hold") return;
    last = performance.now();
    raf = window.requestAnimationFrame(frame);
  };
  eng.kick = start;
  eng.halt = stop;
  start();
  return () => {
    stop();
    eng.kick = () => {};
    eng.halt = undefined;
  };
};

interface ImageLoaderOptions {
  src?: string | null;
  waiting: boolean;
  runId: number;
  w: number;
  h: number;
  density: number;
  crossOrigin: "" | "anonymous" | "use-credentials";
  reduce: boolean;
  onPhase: (phase: AiImageRevealPhase, src: string | null) => void;
  onError: () => void;
}

const useImageLoaderEffect = (
  engineRef: React.RefObject<RevealEngineState>,
  opts: ImageLoaderOptions,
) => {
  const { src, waiting, runId, w, h, density, crossOrigin, reduce, onPhase, onError } = opts;

  useEffect(() => {
    const eng = engineRef.current;
    eng.mode = "idle";
    eng.refined = false;
    eng.latentImg = null;
    eng.kick();
    if (runId < 0 || !src || waiting || (!reduce && !w)) return;

    let alive = true;
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.decoding = "async";
    const handleError = () => {
      if (!alive) return;
      eng.mode = "hold";
      eng.halt?.();
      onPhase("error", null);
      onError();
    };
    const handleLoad = () => {
      if (!alive) return;
      if (reduce) return onPhase("refine", src);
      eng.latentImg = createLatentColorField(img, w, h, density);
      eng.gatherStart = -1;
      eng.refined = false;
      eng.mode = "gather";
      onPhase("gather", src);
      eng.kick();
    };
    img.addEventListener("load", handleLoad);
    img.addEventListener("error", handleError);
    img.src = src;
    return () => {
      alive = false;
      img.removeEventListener("load", handleLoad);
      img.removeEventListener("error", handleError);
    };
  }, [engineRef, src, waiting, runId, w, h, density, crossOrigin, reduce, onPhase, onError]);
};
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
const createGrainTile = (): HTMLCanvasElement | null => {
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
const createLatentColorField = (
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

const drawDiffusionFrame = (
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
/** 柔和中性等待底板 */
const RevealAuroraBackdrop = ({ visible, reduce }: { visible: boolean; reduce: boolean }) => (
  <AnimatePresence initial={false}>
    {visible && (
      <motion.div
        key="reveal-surface"
        data-slot="ai-image-reveal-aurora"
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, ease: REVEAL_EASE_OUT } }}
        className="pointer-events-none absolute inset-0 bg-[#f4f3ef] dark:bg-[#141417]"
      >
        {reduce && <div className="absolute inset-0 bg-foreground/[0.04] dark:bg-white/[0.04]" />}
      </motion.div>
    )}
  </AnimatePresence>
);

/** 宽羽化光学漫射柔光幕（跟随合焦前沿滑落，无生硬扫描白线） */
const RevealScanCurtain = ({
  phase,
  reduce,
  refineSec,
}: {
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}) => {
  if (reduce) return null;
  return (
    <AnimatePresence>
      {phase === "refine" && (
        <motion.div
          key="reveal-curtain"
          aria-hidden="true"
          initial={{ y: "-32%", opacity: 0 }}
          animate={{ y: "112%", opacity: [0, 0.72, 0.56, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: Math.max(0.55, refineSec), ease: REVEAL_EASE_OUT }}
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.22) 48%, transparent 100%)",
          }}
        />
      )}
    </AnimatePresence>
  );
};

/** 单层流光扫字状态文案 */
const RevealShimmerHeading = ({ label, reduce }: { label: string; reduce: boolean }) => (
  <span className="relative inline-block font-sans text-[11.5px] font-medium tracking-tight text-foreground">
    {reduce ? (
      <span>{label}</span>
    ) : (
      <motion.span
        className="inline-block bg-clip-text text-transparent"
        style={{
          backgroundColor: "var(--ui-muted-foreground, var(--muted-foreground))",
          backgroundImage:
            "linear-gradient(105deg, var(--ui-muted-foreground, var(--muted-foreground)) 34%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-muted-foreground, var(--muted-foreground)) 66%)",
          backgroundSize: "240% 100%",
          backgroundRepeat: "no-repeat",
        }}
        animate={{ backgroundPosition: ["100% 0%", "0% 0%"] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
      >
        {label}
      </motion.span>
    )}
  </span>
);

const RevealPendingStatus = ({
  generatingLabel,
  reduce,
}: {
  generatingLabel: string;
  reduce: boolean;
}) => (
  <motion.div
    key="reveal-pending-status"
    initial={{ opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -4, transition: { duration: 0.28, ease: REVEAL_EASE_OUT } }}
    className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start justify-end p-3"
  >
    <div className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1", REVEAL_WAIT_CHIP)}>
      <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
        {!reduce && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-foreground/50 opacity-75" />
        )}
        <span className="relative inline-flex size-1.5 rounded-full bg-foreground/80" />
      </span>
      <RevealShimmerHeading label={generatingLabel} reduce={reduce} />
    </div>
    {!reduce && (
      <div className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-foreground/[0.06] dark:bg-white/[0.06]">
        <motion.div
          className="h-full w-1/3 rounded-full bg-foreground/45 dark:bg-white/55"
          animate={{ x: ["-100%", "360%"] }}
          transition={{ duration: 1.75, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    )}
  </motion.div>
);

const RevealErrorOverlay = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/90 px-6 text-center backdrop-blur-md dark:bg-[#141417]/92"
  >
    <p className="m-0 text-xs font-medium text-muted-foreground">图像加载失败，请重试</p>
    <button
      type="button"
      onClick={onRetry}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-foreground px-4 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90",
        REVEAL_FOCUS_RING,
      )}
    >
      <RotateCcw aria-hidden="true" className="size-3.5" />
      <span>重新生成</span>
    </button>
  </div>
);

const RevealDoneControls = ({
  showReplayButton,
  actions,
  onRetry,
}: {
  showReplayButton: boolean;
  actions?: ReactNode;
  onRetry: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.35, ease: REVEAL_EASE_OUT }}
    className="pointer-events-none absolute inset-0"
  >
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/22 to-transparent opacity-80 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100"
    />
    {actions && (
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/26 to-transparent opacity-80 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100"
      />
    )}
    {showReplayButton && (
      <button
        type="button"
        aria-label="重播显影动画"
        onClick={onRetry}
        className={cn(
          "pointer-events-auto absolute top-2.5 right-2.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 font-sans text-[11px] font-medium transition-all hover:bg-neutral-950/75 active:scale-[0.97]",
          REVEAL_MEDIA_CHIP,
          REVEAL_FOCUS_RING,
        )}
      >
        <RotateCcw aria-hidden="true" className="size-3" />
        <span>重播</span>
      </button>
    )}
    {actions && (
      <div className="pointer-events-auto absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
        {actions}
      </div>
    )}
  </motion.div>
);

interface RevealOverlaysProps {
  phase: AiImageRevealPhase;
  reduce: boolean;
  badge?: string;
  generatingLabel: string;
  showReplayButton: boolean;
  actions?: ReactNode;
  onRetry: () => void;
}

const RevealOverlays = (p: RevealOverlaysProps) => {
  const pending = p.phase === "idle" || p.phase === "gather";
  return (
    <>
      {p.badge && (
        <span
          className={cn(
            "pointer-events-none absolute top-2.5 left-2.5 z-10 inline-flex h-6 items-center rounded-full px-2.5 font-mono text-[10.5px] font-medium tracking-tight tabular-nums transition-colors duration-(--ui-duration-normal)",
            pending ? REVEAL_WAIT_CHIP : REVEAL_MEDIA_CHIP,
          )}
        >
          {p.badge}
        </span>
      )}
      <AnimatePresence>
        {pending && <RevealPendingStatus generatingLabel={p.generatingLabel} reduce={p.reduce} />}
      </AnimatePresence>
      {p.phase === "done" && (
        <RevealDoneControls
          showReplayButton={p.showReplayButton}
          actions={p.actions}
          onRetry={p.onRetry}
        />
      )}
      {p.phase === "error" && <RevealErrorOverlay onRetry={p.onRetry} />}
    </>
  );
};

const RevealCaption = ({
  prompt,
  variant,
  phase,
  alt,
  generatingLabel,
}: {
  prompt?: string;
  variant: AiImageRevealVariant;
  phase: AiImageRevealPhase;
  alt: string;
  generatingLabel: string;
}) => (
  <>
    {Boolean(prompt) && (
      <figcaption
        className={cn(
          "flex flex-col gap-0.5",
          variant === "default" ? "mt-2.5 px-0.5" : "mt-2.5 px-1.5 pb-0.5",
        )}
      >
        <span className="text-xs leading-relaxed text-pretty text-muted-foreground">{prompt}</span>
      </figcaption>
    )}
    <output className="sr-only" aria-live="polite">
      {phase === "error"
        ? "图像加载失败"
        : phase === "done"
          ? `图像已生成：${alt}`
          : generatingLabel}
    </output>
  </>
);
interface RevealControllerInput {
  src?: string | null;
  generating?: boolean;
  colors?: string[];
  density: number;
  duration: number;
  crossOrigin: "" | "anonymous" | "use-credentials";
  reduce: boolean;
  onReveal?: () => void;
  onImageError?: () => void;
}

const useLatestRevealRefs = (input: RevealControllerInput) => {
  const durationRef = useRef(input.duration);
  const callbacksRef = useRef({ onReveal: input.onReveal, onImageError: input.onImageError });
  useEffect(() => {
    durationRef.current = input.duration;
    callbacksRef.current = { onReveal: input.onReveal, onImageError: input.onImageError };
  }, [input.duration, input.onReveal, input.onImageError]);
  return { durationRef, callbacksRef };
};

const useCanvasLoopEffect = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  engineRef: React.RefObject<RevealEngineState>,
  size: { w: number; h: number },
  input: RevealControllerInput,
  durationRef: React.RefObject<number>,
  onRefine: () => void,
) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !size.w || !size.h || input.reduce) return;
    return runCanvasLoop(canvas, ctx, engineRef.current, {
      w: size.w,
      h: size.h,
      colors: input.colors,
      durationRef,
      onRefine,
    });
  }, [canvasRef, engineRef, size.w, size.h, input.colors, input.reduce, durationRef, onRefine]);
};

const useRefineFinishEffect = (phase: AiImageRevealPhase, delayMs: number, onDone: () => void) => {
  useEffect(() => {
    if (phase !== "refine") return;
    const id = window.setTimeout(onDone, delayMs);
    return () => window.clearTimeout(id);
  }, [phase, delayMs, onDone]);
};

const useRevealPhaseActions = (
  cycleKey: string,
  callbacksRef: React.RefObject<{ onReveal?: () => void; onImageError?: () => void }>,
  setState: React.Dispatch<
    React.SetStateAction<{ key: string; phase: AiImageRevealPhase; loadedSrc: string | null }>
  >,
) => {
  const handleRefine = useCallback(
    () => setState((p) => ({ key: cycleKey, phase: "refine", loadedSrc: p.loadedSrc })),
    [cycleKey, setState],
  );
  const handleDone = useCallback(() => {
    setState((p) => ({ key: cycleKey, phase: "done", loadedSrc: p.loadedSrc }));
    callbacksRef.current.onReveal?.();
  }, [cycleKey, callbacksRef, setState]);
  const handlePhase = useCallback(
    (p: AiImageRevealPhase, s: string | null) =>
      setState({ key: cycleKey, phase: p, loadedSrc: s }),
    [cycleKey, setState],
  );
  const handleError = useCallback(() => callbacksRef.current.onImageError?.(), [callbacksRef]);
  return { handleRefine, handleDone, handlePhase, handleError };
};

const useImageRevealController = (
  boxRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  input: RevealControllerInput,
) => {
  const size = useRevealBoxSize(boxRef);
  const [runId, setRunId] = useState(0);
  const [state, setState] = useState<{
    key: string;
    phase: AiImageRevealPhase;
    loadedSrc: string | null;
  }>({ key: "", phase: "idle", loadedSrc: null });

  const waiting = input.generating ?? !input.src;
  const cycleKey = `${waiting ? "wait" : (input.src ?? "")}:${runId}`;
  const phase: AiImageRevealPhase = !waiting && state.key === cycleKey ? state.phase : "idle";
  const loadedSrc = !waiting && state.key === cycleKey ? state.loadedSrc : null;
  const { durationRef, callbacksRef } = useLatestRevealRefs(input);
  const engineRef = useRef<RevealEngineState>({
    mode: "idle",
    gatherStart: -1,
    refined: false,
    latentImg: null,
    kick: () => {},
  });

  const replay = useCallback(() => setRunId((n) => n + 1), []);
  const { handleRefine, handleDone, handlePhase, handleError } = useRevealPhaseActions(
    cycleKey,
    callbacksRef,
    setState,
  );

  useCanvasLoopEffect(canvasRef, engineRef, size, input, durationRef, handleRefine);
  useImageLoaderEffect(engineRef, {
    ...input,
    waiting,
    runId,
    w: size.w,
    h: size.h,
    onPhase: handlePhase,
    onError: handleError,
  });
  useRefineFinishEffect(phase, (input.reduce ? 0.3 : input.duration * 0.56) * 1000, handleDone);

  return { phase, loadedSrc, replay };
};
const RevealBlurBackdrop = ({
  src,
  shown,
  gathering,
  refineSec,
}: {
  src: string;
  shown: boolean;
  gathering: boolean;
  refineSec: number;
}) => (
  <motion.img
    src={src}
    alt=""
    aria-hidden="true"
    draggable={false}
    className="pointer-events-none absolute inset-0 size-full object-cover"
    initial={{ opacity: 0, filter: "blur(30px) saturate(1.12)", scale: 1.07 }}
    animate={{
      opacity: shown ? 1 : gathering ? 0.65 : 0,
      filter: shown ? "blur(12px) saturate(1.04)" : "blur(28px) saturate(1.12)",
      scale: shown ? 1.015 : 1.07,
    }}
    transition={{ duration: shown ? refineSec * 0.9 : 0.45, ease: REVEAL_EASE_OUT }}
  />
);

interface RevealSharpCurtainProps {
  src: string;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}

/** 通过动态羽化线性渐变遮罩实现自上而下的无接缝光学合焦显影 */
const RevealSharpCurtain = ({ src, alt, phase, reduce, refineSec }: RevealSharpCurtainProps) => {
  const shown = phase === "refine" || phase === "done";
  const sweep = useMotionValue(phase === "done" ? 132 : -8);
  const featherMask = useMotionTemplate`linear-gradient(180deg, #000 0%, #000 calc(${sweep}% - 28%), rgba(0,0,0,0.42) calc(${sweep}% - 12%), transparent ${sweep}%)`;

  useEffect(() => {
    if (reduce) return;
    if (phase === "refine") {
      sweep.set(-8);
      const ctrl = animate(sweep, 132, { duration: refineSec, ease: REVEAL_EASE_OUT });
      return () => ctrl.stop();
    }
    sweep.set(phase === "done" ? 132 : -8);
  }, [phase, reduce, refineSec, sweep]);

  const restScale = reduce ? 1 : 1.025;
  const maskStyle =
    reduce || phase === "done"
      ? undefined
      : { maskImage: featherMask, WebkitMaskImage: featherMask };

  return (
    <motion.img
      src={src}
      alt={shown ? alt : ""}
      draggable={false}
      style={maskStyle}
      className="absolute inset-0 size-full object-cover"
      initial={{ opacity: 0, scale: restScale }}
      animate={{ opacity: shown ? 1 : 0, scale: shown ? 1 : restScale }}
      transition={{ duration: shown ? refineSec * 0.85 : 0.22, ease: REVEAL_EASE_OUT }}
    />
  );
};

interface RevealStageBodyProps {
  loadedSrc: string | null;
  alt: string;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
  badge?: string;
  generatingLabel: string;
  showReplayButton: boolean;
  actions?: ReactNode;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onRetry: () => void;
}

const RevealCanvasLayer = ({
  canvasRef,
  phase,
  reduce,
  refineSec,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  phase: AiImageRevealPhase;
  reduce: boolean;
  refineSec: number;
}) => {
  const shown = phase === "refine" || phase === "done";
  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ visibility: phase === "done" || reduce ? "hidden" : "visible" }}
      initial={false}
      animate={{ opacity: shown ? 0 : 1, filter: phase === "gather" ? "blur(14px)" : "blur(0px)" }}
      transition={{ duration: shown ? refineSec * 0.72 : 0.35, ease: "easeOut" }}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
};

const RevealStageBody = ({ canvasRef, ...p }: RevealStageBodyProps) => {
  const shown = p.phase === "refine" || p.phase === "done";
  return (
    <>
      <RevealAuroraBackdrop visible={!shown} reduce={p.reduce} />
      {p.loadedSrc && !p.reduce && (
        <RevealBlurBackdrop
          src={p.loadedSrc}
          shown={shown}
          gathering={p.phase === "gather"}
          refineSec={p.refineSec}
        />
      )}
      <RevealCanvasLayer
        canvasRef={canvasRef}
        phase={p.phase}
        reduce={p.reduce}
        refineSec={p.refineSec}
      />
      {p.loadedSrc && (
        <RevealSharpCurtain
          src={p.loadedSrc}
          alt={p.alt}
          phase={p.phase}
          reduce={p.reduce}
          refineSec={p.refineSec}
        />
      )}
      <RevealScanCurtain phase={p.phase} reduce={p.reduce} refineSec={p.refineSec} />
      <RevealOverlays
        phase={p.phase}
        reduce={p.reduce}
        badge={p.badge}
        generatingLabel={p.generatingLabel}
        showReplayButton={p.showReplayButton}
        actions={p.actions}
        onRetry={p.onRetry}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/[0.06] dark:ring-white/[0.09]"
      />
    </>
  );
};

const extractRevealOptions = (props: AiImageRevealProps) => {
  const {
    src,
    alt,
    generating,
    variant = "default",
    radius = "lg",
    badge,
    showReplayButton = false,
    actions,
    aspectRatio = 1,
    prompt,
    generatingLabel = "正在生成图像",
    colors,
    density = 1,
    duration = 2.4,
    crossOrigin = "anonymous",
    onReveal,
    onImageError,
    className,
    ...rest
  } = props;
  return {
    ctrlInput: { src, generating, colors, density, duration, crossOrigin, onReveal, onImageError },
    view: {
      alt,
      variant,
      radius,
      badge,
      showReplayButton,
      actions,
      aspectRatio,
      prompt,
      generatingLabel,
      duration,
      className,
      rest,
    },
  };
};

type RevealViewOptions = ReturnType<typeof extractRevealOptions>["view"];

const buildStageClass = (radius: RevealViewOptions["radius"], variant: AiImageRevealVariant) =>
  cn(
    "relative w-full overflow-hidden bg-[#f4f3ef] dark:bg-[#141417]",
    variant === "default" && "shadow-xs",
    REVEAL_STAGE_RADIUS[radius],
  );

export const AiImageReveal = forwardRef<AiImageRevealHandle, AiImageRevealProps>(
  function AiImageReveal(props, ref) {
    const reduce = Boolean(useReducedMotion());
    const boxRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { ctrlInput, view } = extractRevealOptions(props);
    const { phase, loadedSrc, replay } = useImageRevealController(boxRef, canvasRef, {
      ...ctrlInput,
      reduce,
    });
    useImperativeHandle(ref, () => ({ replay }), [replay]);

    return (
      <figure
        {...view.rest}
        data-slot="ai-image-reveal"
        data-phase={phase}
        data-variant={view.variant}
        aria-busy={phase === "idle" || phase === "gather"}
        className={cn("m-0 w-full", REVEAL_SHELL_VARIANT[view.variant], view.className)}
      >
        <div
          ref={boxRef}
          style={{ aspectRatio: String(view.aspectRatio) }}
          className={buildStageClass(view.radius, view.variant)}
        >
          <RevealStageBody
            loadedSrc={loadedSrc}
            alt={view.alt}
            phase={phase}
            reduce={reduce}
            refineSec={reduce ? 0.3 : view.duration * 0.56}
            badge={view.badge}
            generatingLabel={view.generatingLabel}
            showReplayButton={view.showReplayButton}
            actions={view.actions}
            canvasRef={canvasRef}
            onRetry={replay}
          />
        </div>
        <RevealCaption
          prompt={view.prompt}
          variant={view.variant}
          phase={phase}
          alt={view.alt}
          generatingLabel={view.generatingLabel}
        />
      </figure>
    );
  },
);
