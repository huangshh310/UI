/**
 * matt-reasoning-effort 的共享档位配置、类型、色阶与几何纯函数。
 */

export type ReasoningEffortLevel = "low" | "medium" | "high" | "max";

export type ReasoningEffortVariant =
  | "stepped"
  | "segmented"
  | "popover"
  | "icon"
  | "budget"
  | "cards"
  | "dial"
  | "spectrum"
  | "orbit"
  | "rack"
  | "matrix";

export interface ReasoningEffortOption {
  value: ReasoningEffortLevel;
  label: string;
  description: string;
  latency: string;
  tokenBudget?: string;
  badge?: string;
  bars: 1 | 2 | 3 | 4;
}

export const DEFAULT_REASONING_OPTIONS: ReasoningEffortOption[] = [
  {
    value: "low",
    label: "快速",
    description: "日常问答与快速润色",
    latency: "~1s",
    tokenBudget: "2K",
    bars: 1,
  },
  {
    value: "medium",
    label: "均衡",
    description: "兼顾思考质量与响应速度",
    latency: "~4s",
    tokenBudget: "8K",
    badge: "默认",
    bars: 2,
  },
  {
    value: "high",
    label: "深度",
    description: "复杂代码、数学与逻辑",
    latency: "~12s",
    tokenBudget: "24K",
    bars: 3,
  },
  {
    value: "max",
    label: "极致",
    description: "长程架构推演与全面反思",
    latency: "~30s",
    tokenBudget: "64K",
    bars: 4,
  },
];

export const VALID_LEVELS = new Set<ReasoningEffortLevel>(["low", "medium", "high", "max"]);

export const VALID_VARIANTS = new Set<ReasoningEffortVariant>([
  "stepped",
  "segmented",
  "popover",
  "icon",
  "budget",
  "cards",
  "dial",
  "spectrum",
  "orbit",
  "rack",
  "matrix",
]);

export const RACK_NUMERALS = ["I", "II", "III", "IV"] as const;
export const DIAL_CENTER = 86;
export const DIAL_ARC_R = 68;
export const DIAL_MIN_DEG = -135;
export const DIAL_MAX_DEG = 135;
export const DIAL_SPAN_DEG = DIAL_MAX_DEG - DIAL_MIN_DEG;
export const DIAL_ARC_LEN = (DIAL_ARC_R * Math.PI * DIAL_SPAN_DEG) / 180;
export const DIAL_TICK_COUNT = 37;

export const EFFORT_RGB_STOPS: readonly [number, number, number][] = [
  [56, 189, 248],
  [59, 130, 246],
  [139, 92, 246],
  [217, 70, 239],
];

export const ORBIT_SHELL_RADII = [20, 35, 50, 65] as const;

export const sampleEffortRgb = (pos: number, count = 4): [number, number, number] => {
  const maxStop = EFFORT_RGB_STOPS.length - 1;
  const scaled = count <= 1 ? 0 : (pos / (count - 1)) * maxStop;
  const clamped = Math.max(0, Math.min(maxStop, scaled));
  const lo = Math.floor(clamped);
  const hi = Math.min(maxStop, lo + 1);
  const t = clamped - lo;
  const a = EFFORT_RGB_STOPS[lo]!;
  const b = EFFORT_RGB_STOPS[hi]!;
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
};

export const orbitIndexFromPointer = (
  rect: DOMRect,
  clientX: number,
  clientY: number,
  count: number,
): number => {
  const dist = Math.hypot(
    clientX - (rect.left + rect.width / 2),
    clientY - (rect.top + rect.height / 2),
  );
  const r = dist * (rect.width > 0 ? 156 / rect.width : 1);
  let best = 0;
  let bestDiff = Infinity;
  const n = Math.min(count, ORBIT_SHELL_RADII.length);
  for (let i = 0; i < n; i += 1) {
    const diff = Math.abs(r - ORBIT_SHELL_RADII[i]!);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return best;
};

export const rgbCss = (rgb: [number, number, number], alpha = 1): string =>
  alpha >= 1
    ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

export const normalizeLevel = (raw: string | null): ReasoningEffortLevel =>
  raw && VALID_LEVELS.has(raw as ReasoningEffortLevel) ? (raw as ReasoningEffortLevel) : "medium";

export const normalizeVariant = (raw: string | null): ReasoningEffortVariant =>
  raw && VALID_VARIANTS.has(raw as ReasoningEffortVariant)
    ? (raw as ReasoningEffortVariant)
    : "segmented";

export const escapeHtml = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const dialPolar = (deg: number, radius: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: DIAL_CENTER + radius * Math.cos(rad),
    y: DIAL_CENTER + radius * Math.sin(rad),
  };
};

export const DIAL_FULL_ARC = (() => {
  const start = dialPolar(DIAL_MIN_DEG, DIAL_ARC_R);
  const end = dialPolar(DIAL_MAX_DEG, DIAL_ARC_R);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${DIAL_ARC_R} ${DIAL_ARC_R} 0 1 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
})();

export const dialPosFromPointer = (
  rect: DOMRect,
  clientX: number,
  clientY: number,
  count: number,
): number => {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rawDeg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
  const normalized = rawDeg > 180 ? rawDeg - 360 : rawDeg;
  const clamped = Math.min(DIAL_MAX_DEG, Math.max(DIAL_MIN_DEG, normalized));
  const ratio = (clamped - DIAL_MIN_DEG) / DIAL_SPAN_DEG;
  return ratio * Math.max(1, count - 1);
};
