/**
 * AiLoadingState 的样式映射与 3×3 光学余晖点阵帧序列。
 */
import { cva } from "class-variance-authority";
import type { AiLoadingPattern, AiLoadingSize } from "./ai-loading-state.types.js";

export const aiLoadingStateVariants = cva(
  "inline-flex items-center font-sans tracking-tight select-none",
  {
    variants: {
      variant: {
        inline: "",
        pill: "rounded-full border border-solid border-border/90 bg-card/95 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_18px_-10px_rgba(15,23,42,0.14)] backdrop-blur-sm dark:border-white/10 dark:bg-card/85 dark:shadow-[0_6px_20px_-10px_rgba(0,0,0,0.65)]",
        card: "rounded-xl border border-solid border-border/90 bg-card/95 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.14)] backdrop-blur-sm dark:border-white/10 dark:bg-card/85 dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)]",
      },
      size: {
        sm: "gap-2 text-xs",
        md: "gap-2.5 text-[13px]",
        lg: "gap-3 text-sm",
      },
    },
    compoundVariants: [
      { variant: "pill", size: "sm", className: "px-2.5 py-1" },
      { variant: "pill", size: "md", className: "px-3.5 py-1.5" },
      { variant: "pill", size: "lg", className: "px-4 py-2" },
      { variant: "card", size: "sm", className: "px-3 py-2" },
      { variant: "card", size: "md", className: "px-3.5 py-2.5" },
      { variant: "card", size: "lg", className: "px-4 py-3" },
    ],
    defaultVariants: {
      variant: "inline",
      size: "md",
    },
  },
);

export const AI_LOADING_GRID_CLASS: Record<AiLoadingSize, string> = {
  sm: "size-3 gap-[1.5px]",
  md: "size-3.5 gap-[2px]",
  lg: "size-4 gap-[2px]",
};

export const AI_LOADING_SHIMMER_GRADIENT =
  "linear-gradient(105deg, var(--ui-muted-foreground, var(--muted-foreground)) 34%, var(--ui-foreground, var(--foreground)) 50%, var(--ui-muted-foreground, var(--muted-foreground)) 66%)";

/** 3×3 网格外圈顺时针索引顺序 */
const ORBIT_RING = [0, 1, 2, 5, 8, 7, 6, 3] as const;

const computeOrbit = (step: number): number[] => {
  const out = Array<number>(9).fill(0.12);
  out[4] = 0.24;
  const head = step % ORBIT_RING.length;
  out[ORBIT_RING[head]!] = 1;
  out[ORBIT_RING[(head + 7) % 8]!] = 0.62;
  out[ORBIT_RING[(head + 6) % 8]!] = 0.34;
  out[ORBIT_RING[(head + 5) % 8]!] = 0.18;
  return out;
};

const computeSurfer = (step: number): number[] => {
  const wave = step % 7;
  return Array.from({ length: 9 }, (_, i) => {
    const diag = Math.floor(i / 3) + (i % 3);
    const dist = Math.abs(diag - wave);
    if (dist === 0) return 1;
    if (dist === 1) return 0.56;
    if (dist === 2) return 0.26;
    return 0.12;
  });
};

const computeDots = (step: number): number[] => {
  const order = [0, 4, 8, 2, 6, 1, 7, 3, 5];
  const a = order[step % 9]!;
  const b = order[(step + 3) % 9]!;
  const c = order[(step + 6) % 9]!;
  return Array.from({ length: 9 }, (_, i) => {
    if (i === a) return 1;
    if (i === b) return 0.58;
    if (i === c) return 0.3;
    return 0.12;
  });
};

const computeDrive = (step: number): number[] => {
  const phase = step % 4;
  const colBright = [
    phase === 0 ? 1 : 0.2,
    phase === 1 || phase === 3 ? 0.94 : 0.3,
    phase === 2 ? 1 : 0.2,
  ];
  return Array.from({ length: 9 }, (_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return Math.min(1, colBright[col]! + (row === 1 ? 0.16 : 0));
  });
};

/** 计算 3×3 光学余晖点阵中每个单元在当前节拍下的亮度（0.12 – 1） */
export const computeMatrixOpacities = (
  pattern: AiLoadingPattern,
  step: number,
  paused: boolean,
): number[] => {
  if (paused) return [0.28, 0.68, 0.28, 0.68, 1, 0.68, 0.28, 0.68, 0.28];
  if (pattern === "orbit") return computeOrbit(step);
  if (pattern === "surfer") return computeSurfer(step);
  if (pattern === "dots") return computeDots(step);
  return computeDrive(step);
};
