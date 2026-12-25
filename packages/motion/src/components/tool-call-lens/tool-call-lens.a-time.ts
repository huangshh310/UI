import type {
  ToolCallLensData,
  ToolCallLensRange,
  ToolCallLensTick,
  ToolCallLensWindow,
} from "./tool-call-lens.types.js";

export const DEFAULT_RANGE: ToolCallLensRange = "7d";
export const DEFAULT_RANGES: readonly ToolCallLensRange[] = ["24h", "7d", "30d"];
export const DEFAULT_SLOW_AFTER = 500;
export const MIN_WINDOW_RATIO = 0.04;
export const SLIDER_MAX = 1000;
export const Y_MIN_MS = 14;
export const Y_MAX_MS = 1600;

export const Y_TICKS: readonly { ms: number; label: string }[] = [
  { ms: 1000, label: "1s" },
  { ms: 500, label: "500ms" },
  { ms: 250, label: "250ms" },
  { ms: 100, label: "100ms" },
  { ms: 50, label: "50ms" },
  { ms: 25, label: "25ms" },
];

export const LENS_PIXEL_CELLS: readonly boolean[] = [
  true,
  true,
  true,
  false,
  false,
  false,
  true,
  false,
  true,
];

const WEEKDAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
const RANGE_SPAN_MS: Record<ToolCallLensRange, number> = {
  "24h": DAY_MS,
  "7d": 7 * DAY_MS,
  "30d": 30 * DAY_MS,
};

const pad2 = (n: number) => String(n).padStart(2, "0");

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const latencyToYRatio = (latencyMs: number) => {
  const safe = clamp(latencyMs, Y_MIN_MS, Y_MAX_MS);
  return (Math.log(safe) - Math.log(Y_MIN_MS)) / (Math.log(Y_MAX_MS) - Math.log(Y_MIN_MS));
};

export const timeToRatio = (at: number, domain: ToolCallLensWindow) => {
  const span = Math.max(1, domain.end - domain.start);
  return clamp((at - domain.start) / span, 0, 1);
};

export const ratioToTime = (ratio: number, domain: ToolCallLensWindow) =>
  Math.round(domain.start + clamp(ratio, 0, 1) * (domain.end - domain.start));

export const formatBoundaryTime = (at: number, range: ToolCallLensRange): string => {
  const d = new Date(at);
  const hhmm = `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (range === "24h") return hhmm;
  if (range === "7d") return `${WEEKDAY_NAMES[d.getUTCDay()]} ${hhmm}`;
  return `${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())} ${hhmm}`;
};

export const formatWindowSpan = (win: ToolCallLensWindow, range: ToolCallLensRange) =>
  `${formatBoundaryTime(win.start, range)} 至 ${formatBoundaryTime(win.end, range)}`;

const formatTickLabel = (at: number, range: ToolCallLensRange): string => {
  const d = new Date(at);
  if (range === "24h") return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (range === "7d") return WEEKDAY_NAMES[d.getUTCDay()] ?? "";
  return `${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())}`;
};

export const buildXTicks = (
  domain: ToolCallLensWindow,
  range: ToolCallLensRange,
): readonly ToolCallLensTick[] => {
  const step = range === "24h" ? 4 * HOUR_MS : range === "7d" ? DAY_MS : 6 * DAY_MS;
  const first = Math.ceil(domain.start / step) * step;
  const ticks: ToolCallLensTick[] = [];
  for (let t = first; t < domain.end; t += step) {
    const ratio = timeToRatio(t, domain);
    if (ratio >= 0.04 && ratio <= 0.96) {
      ticks.push({ at: t, ratio, label: formatTickLabel(t, range) });
    }
  }
  return ticks;
};

export const isTickHiddenByPill = (
  tickRatio: number,
  window: ToolCallLensWindow | null,
  domain: ToolCallLensWindow,
  pillHalfRatio: number,
) => {
  if (!window) return false;
  const center = (timeToRatio(window.start, domain) + timeToRatio(window.end, domain)) / 2;
  const clampedCenter = clamp(center, pillHalfRatio, 1 - pillHalfRatio);
  return Math.abs(tickRatio - clampedCenter) < pillHalfRatio + 0.03;
};

export const resolveDomain = (
  data: ToolCallLensData | undefined,
  range: ToolCallLensRange,
): ToolCallLensWindow => {
  if (data?.domain && data.domain.end > data.domain.start) return data.domain;
  if (!data || data.events.length === 0) return { start: 0, end: RANGE_SPAN_MS[range] };
  let minAt = data.events[0]!.at;
  let maxAt = minAt;
  for (const ev of data.events) {
    if (ev.at < minAt) minAt = ev.at;
    if (ev.at > maxAt) maxAt = ev.at;
  }
  return maxAt > minAt ? { start: minAt, end: maxAt } : { start: minAt, end: minAt + HOUR_MS };
};

export const clampWindowToDomain = (
  win: ToolCallLensWindow | null | undefined,
  domain: ToolCallLensWindow,
): ToolCallLensWindow | null => {
  if (!win) return null;
  const start = clamp(Math.min(win.start, win.end), domain.start, domain.end);
  const end = clamp(Math.max(win.start, win.end), domain.start, domain.end);
  return end > start ? { start, end } : null;
};

export const stepSliderRatio = (key: string, current: number): number | undefined => {
  if (key === "ArrowLeft") return clamp(current - 0.02, 0, 1);
  if (key === "ArrowRight") return clamp(current + 0.02, 0, 1);
  if (key === "Home") return 0;
  if (key === "End") return 1;
  return undefined;
};
