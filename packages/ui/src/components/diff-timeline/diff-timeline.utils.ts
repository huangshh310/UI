/**
 * DiffTimeline 的纯函数工具：时间/数字格式化、刻度、像素标记哈希与曲线采样。
 */

/** 将秒数格式化为 m:ss，超过一小时继续累计分钟 */
export function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

/** 窄容器下的紧凑计数：4.8k / 1.2m，去掉多余的 .0 */
export function formatCompactCount(value: number): string {
  const abs = Math.abs(value);
  const scaled = abs >= 1_000_000 ? abs / 1_000_000 : abs / 1_000;
  const unit = abs >= 1_000_000 ? "m" : "k";
  const text = scaled.toFixed(1).replace(/\.0$/, "");
  return `${value < 0 ? "−" : ""}${text}${unit}`;
}

/** 带符号的计数：新增恒为 +，删除恒为 −，净值按正负号 */
export function formatSigned(value: number, sign: "+" | "−" | "net" = "net"): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (sign === "net") return `${safe < 0 ? "−" : "+"}${Math.abs(safe)}`;
  return `${sign}${Math.abs(safe)}`;
}

/** 轴刻度数字：达到一千后改用紧凑形式 */
export function formatAxisValue(value: number): string {
  if (Math.abs(value) >= 1000) return formatCompactCount(value);
  return String(Number.isInteger(value) ? value : value.toFixed(1));
}

/** 生成 Y 轴整齐刻度：0 起步、约 4 段，空数据时回退为 0..4 */
export function resolveNiceScale(maxValue: number): {
  max: number;
  step: number;
  ticks: number[];
} {
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    return { max: 4, step: 1, ticks: [0, 1, 2, 3, 4] };
  }
  const rawStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const nice = [1, 2, 2.5, 5, 10].find((step) => normalized <= step) ?? 10;
  const step = Math.max(1, Math.round(nice * magnitude));
  const max = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= max; value += step) ticks.push(value);
  return { max, step, ticks };
}

const TIME_TICK_STEPS = [
  1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 21600, 43200, 86400,
];

/** 生成时间轴刻度：最多约 6 个标签，并始终包含终点 */
export function resolveTimeTicks(duration: number): number[] {
  const safe = Number.isFinite(duration) && duration > 0 ? duration : 60;
  const step = TIME_TICK_STEPS.find((candidate) => safe / candidate <= 5) ?? safe / 4;
  const ticks: number[] = [];
  for (let at = 0; at <= safe + 1e-6; at += step) ticks.push(Math.min(at, safe));
  if (safe - (ticks.at(-1) ?? 0) > 1e-6) ticks.push(safe);
  return ticks;
}

/** FNV-1a 哈希：从 agent.id 稳定派生像素图案与色调 */
export function hashAgentId(id: string): number {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 9 位像素图案；若亮起少于 4 格则取补集，保证标记清晰可辨 */
export function resolveAgentMask(id: string): number {
  const raw = hashAgentId(id) & 0x1ff;
  let bits = 0;
  for (let value = raw; value > 0; value >>= 1) bits += value & 1;
  return bits >= 4 ? raw : ~raw & 0x1ff;
}

export type DiffFileKind = "code" | "image" | "file";

const IMAGE_EXTENSIONS: Record<string, true> = {
  png: true,
  jpg: true,
  jpeg: true,
  gif: true,
  webp: true,
  svg: true,
  avif: true,
  ico: true,
  bmp: true,
};
const CODE_EXTENSIONS: Record<string, true> = {
  ts: true,
  tsx: true,
  js: true,
  jsx: true,
  mjs: true,
  cjs: true,
  css: true,
  scss: true,
  less: true,
  html: true,
  json: true,
  md: true,
  mdx: true,
  py: true,
  go: true,
  rs: true,
  rb: true,
  java: true,
  kt: true,
  swift: true,
  sh: true,
  yml: true,
  yaml: true,
  toml: true,
  xml: true,
  vue: true,
  svelte: true,
};

/** 按扩展名分辨文件图标类别 */
export function resolveFileKind(file: string): DiffFileKind {
  const base = splitFilePath(file).base;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "file";
  const ext = base.slice(dot + 1).toLowerCase();
  if (Object.hasOwn(IMAGE_EXTENSIONS, ext)) return "image";
  if (Object.hasOwn(CODE_EXTENSIONS, ext)) return "code";
  return "file";
}

/** 拆分目录前缀（含结尾斜杠）与文件名 */
export function splitFilePath(file: string): { folder: string; base: string } {
  const normalized = (file || "Untitled").replaceAll("\\", "/");
  const slash = normalized.lastIndexOf("/");
  if (slash < 0) return { folder: "", base: normalized };
  return { folder: normalized.slice(0, slash + 1), base: normalized.slice(slash + 1) };
}

const smoothStep = (value: number): number => {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value * value * (3 - 2 * value);
};

interface SeriesSource {
  at: number;
  added: number;
  removed: number;
}

/** 在时刻 t 处求累计值：每次编辑在 ±3.6% 时长内平滑过渡，最新编辑在终点仍连续 */
function seriesValueAt(
  edits: readonly SeriesSource[],
  key: "added" | "removed" | "net",
  at: number,
  halfWindow: number,
): number {
  let total = 0;
  for (const edit of edits) {
    if (edit.at - halfWindow > at) break;
    const delta = key === "net" ? edit.added - edit.removed : edit[key];
    if (!delta) continue;
    const progress =
      edit.at <= 0 ? 1 : smoothStep((at - (edit.at - halfWindow)) / (2 * halfWindow));
    total += delta * progress;
  }
  return total;
}

export interface DiffChartGeometry {
  addLine: string;
  addArea: string;
  removeLine: string;
  removeArea: string;
  netLine: string;
  endXPercent: number;
  endAddPercent: number;
  endRemovePercent: number;
  endNetPercent: number;
  hasSeries: boolean;
}

const EMPTY_GEOMETRY: DiffChartGeometry = {
  addLine: "",
  addArea: "",
  removeLine: "",
  removeArea: "",
  netLine: "",
  endXPercent: 0,
  endAddPercent: 100,
  endRemovePercent: 100,
  endNetPercent: 100,
  hasSeries: false,
};

interface SampledSeries {
  addPoints: string[];
  removePoints: string[];
  netPoints: string[];
  endX: number;
  lastAdd: number;
  lastRemove: number;
  lastNet: number;
}

function sampleDiffSeries(
  visible: readonly SeriesSource[],
  duration: number,
  elapsed: number,
  yMax: number,
  width: number,
  height: number,
  samples: number,
): SampledSeries {
  const safeDuration = Math.max(duration, 1);
  const endX = Math.max(0, Math.min(1, elapsed / safeDuration)) * width;
  const halfWindow = Math.max(0.5, safeDuration * 0.015);
  const count = Math.max(1, Math.round((samples * endX) / width));
  const addPoints: string[] = [];
  const removePoints: string[] = [];
  const netPoints: string[] = [];
  let lastAdd = 0;
  let lastRemove = 0;
  let lastNet = 0;
  for (let index = 0; index <= count; index += 1) {
    const x = index === count ? endX : (endX * index) / count;
    const at = (x / width) * safeDuration;
    lastAdd = seriesValueAt(visible, "added", at, halfWindow);
    lastRemove = seriesValueAt(visible, "removed", at, halfWindow);
    lastNet = seriesValueAt(visible, "net", at, halfWindow);
    addPoints.push(`${x.toFixed(1)} ${(height - (lastAdd / yMax) * height).toFixed(1)}`);
    removePoints.push(`${x.toFixed(1)} ${(height - (lastRemove / yMax) * height).toFixed(1)}`);
    netPoints.push(`${x.toFixed(1)} ${(height - (lastNet / yMax) * height).toFixed(1)}`);
  }
  return { addPoints, removePoints, netPoints, endX, lastAdd, lastRemove, lastNet };
}

const pointsToPath = (points: readonly string[]): string =>
  `M${points[0]}${points
    .slice(1)
    .map((point) => `L${point}`)
    .join("")}`;

/** 采样生成叠加面积曲线：添加、删除与净值共用同一组时间刻度与 Y 轴 */
export function buildDiffChartGeometry(
  visible: readonly SeriesSource[],
  duration: number,
  elapsed: number,
  yMax: number,
  width: number,
  height: number,
  samples: number,
): DiffChartGeometry {
  if (visible.length === 0) return EMPTY_GEOMETRY;
  const { addPoints, removePoints, netPoints, endX, lastAdd, lastRemove, lastNet } =
    sampleDiffSeries(visible, duration, elapsed, yMax, width, height, samples);
  const addLine = pointsToPath(addPoints);
  const removeLine = pointsToPath(removePoints);
  const netLine = pointsToPath(netPoints);
  const closeArea = (line: string): string => `${line}L${endX.toFixed(1)} ${height}L0 ${height}Z`;
  const toPercentY = (value: number) => Math.max(0, Math.min(100, (1 - value / yMax) * 100));
  return {
    addLine,
    addArea: closeArea(addLine),
    removeLine,
    removeArea: closeArea(removeLine),
    netLine,
    endXPercent: Math.max(0, Math.min(100, (endX / width) * 100)),
    endAddPercent: toPercentY(lastAdd),
    endRemovePercent: toPercentY(lastRemove),
    endNetPercent: toPercentY(lastNet),
    hasSeries: true,
  };
}
