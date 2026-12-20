import type {
  BillingCatalogItem,
  BillingDuration,
  BillingRepeat,
  BillingScheduleLine,
  BillingScheduleLineInput,
  BillingTiming,
} from "./billing-schedule.types.js";

export const DURATION_OPTIONS: readonly {
  value: BillingDuration;
  label: string;
  months: number;
}[] = [
  { value: "milestone", label: "里程碑", months: 0 },
  { value: "1m", label: "1 个月", months: 1 },
  { value: "3m", label: "3 个月", months: 3 },
  { value: "6m", label: "6 个月", months: 6 },
  { value: "12m", label: "12 个月", months: 12 },
];

export const REPEAT_OPTIONS: readonly {
  value: BillingRepeat;
  label: string;
  unit: string;
}[] = [
  { value: "once", label: "一次性", unit: "/ 次" },
  { value: "monthly", label: "按月", unit: "/ 月" },
  { value: "quarterly", label: "按季", unit: "/ 季" },
  { value: "yearly", label: "按年", unit: "/ 年" },
];

export const TIMING_OPTIONS: readonly { value: BillingTiming; label: string }[] = [
  { value: "advance", label: "预付账单" },
  { value: "arrears", label: "后付账单" },
];

export const DEFAULT_CATALOG: readonly BillingCatalogItem[] = [
  { name: "初始化部署费", repeat: "once", price: 4999 },
  { name: "平台企业版许可", repeat: "monthly", price: 1200 },
  { name: "高级技术支持", repeat: "monthly", price: 350 },
  { name: "扩展席位（10 席）", repeat: "monthly", price: 240 },
  { name: "上线培训工作坊", repeat: "once", price: 1500 },
];

export const DEFAULT_LINES: readonly BillingScheduleLineInput[] = [
  {
    id: "line-setup",
    kind: "product",
    name: "初始化部署费",
    repeat: "once",
    price: 4999,
    billed: "advance",
  },
];

const WEEKDAYS_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"] as const;

export function normalizeLines(
  inputs?: readonly BillingScheduleLineInput[],
): BillingScheduleLine[] {
  const src = inputs ?? DEFAULT_LINES;
  return src.map((item, idx) => {
    const id = item.id ?? `bs-line-${idx + 1}`;
    if (item.kind === "product") {
      return {
        id,
        kind: "product",
        name: item.name,
        repeat: item.repeat,
        price: Math.max(0, Number.isFinite(item.price) ? item.price : 0),
        billed: item.billed ?? "advance",
      };
    }
    if (item.kind === "discount") {
      return { id, kind: "discount", percent: Math.min(100, Math.max(0, item.percent)) };
    }
    return { id, kind: "minimum", amount: Math.max(0, item.amount) };
  });
}

export function parseIsoDate(iso: string): { y: number; m: number; d: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return { y: 2026, m: 1, d: 1 };
  const y = Number(match[1]);
  const m = Math.min(12, Math.max(1, Number(match[2])));
  const maxD = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const d = Math.min(maxD, Math.max(1, Number(match[3])));
  return { y, m, d };
}

export function toIsoDate(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function addMonthsInclusive(iso: string, months: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const targetZeroMonth = m - 1 + months;
  const targetYear = y + Math.floor(targetZeroMonth / 12);
  const targetMonth = ((targetZeroMonth % 12) + 12) % 12;
  const maxDayInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDayInMonth);
  const endDate = new Date(Date.UTC(targetYear, targetMonth, clampedDay - 1));
  return toIsoDate(endDate.getUTCFullYear(), endDate.getUTCMonth() + 1, endDate.getUTCDate());
}

export function shiftCalendarDay(iso: string, deltaDays: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const next = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return toIsoDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

export function shiftCalendarMonth(iso: string, deltaMonths: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const total = m - 1 + deltaMonths;
  const nextY = y + Math.floor(total / 12);
  const nextM = (((total % 12) + 12) % 12) + 1;
  const maxD = new Date(Date.UTC(nextY, nextM, 0)).getUTCDate();
  return toIsoDate(nextY, nextM, Math.min(d, maxD));
}

export function formatShortDate(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  return `${y}年${m}月${d}日`;
}

export function formatFullDateAria(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  const wd = WEEKDAYS_ZH[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
  return `${y}年${m}月${d}日 ${wd}`;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

export function buildCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const mondayOffset = (firstDow + 6) % 7;
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const dt = new Date(Date.UTC(year, month - 1, 1 - mondayOffset + i));
    const cy = dt.getUTCFullYear();
    const cm = dt.getUTCMonth() + 1;
    const cd = dt.getUTCDate();
    cells.push({ iso: toIsoDate(cy, cm, cd), day: cd, inMonth: cy === year && cm === month });
  }
  return cells;
}

export function formatAmount(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return safe.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function parseNumericText(raw: string): number {
  const cleaned = raw.replaceAll(/[^\d.]/g, "");
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? Math.max(0, val) : 0;
}

export function durationMonths(duration: BillingDuration): number {
  return DURATION_OPTIONS.find((item) => item.value === duration)?.months ?? 0;
}

export function durationLabel(duration: BillingDuration): string {
  return DURATION_OPTIONS.find((item) => item.value === duration)?.label ?? "里程碑";
}

export function repeatMeta(repeat: BillingRepeat) {
  return REPEAT_OPTIONS.find((item) => item.value === repeat) ?? REPEAT_OPTIONS[0]!;
}

export function timingLabel(timing: BillingTiming): string {
  return TIMING_OPTIONS.find((item) => item.value === timing)?.label ?? "预付账单";
}

function lineOccurrences(repeat: BillingRepeat, months: number): number {
  if (months <= 0 || repeat === "once") return 1;
  if (repeat === "monthly") return months;
  if (repeat === "quarterly") return Math.max(1, Math.ceil(months / 3));
  return Math.max(1, months / 12);
}

export function computeBillingTotals(
  lines: readonly BillingScheduleLine[],
  duration: BillingDuration,
) {
  const months = durationMonths(duration);
  const discountLine = lines.find((l) => l.kind === "discount");
  const minimumLine = lines.find((l) => l.kind === "minimum");
  const discountFactor = discountLine ? Math.max(0, 1 - discountLine.percent / 100) : 1;

  let firstInvoiceRaw = 0;
  let phaseRaw = 0;
  for (const line of lines) {
    if (line.kind !== "product") continue;
    if (line.billed === "advance") firstInvoiceRaw += line.price;
    phaseRaw += line.price * lineOccurrences(line.repeat, months);
  }

  const firstInvoice = Math.round(firstInvoiceRaw * discountFactor * 100) / 100;
  const discountedPhase = Math.round(phaseRaw * discountFactor * 100) / 100;
  const minimumApplies = Boolean(minimumLine && discountedPhase < minimumLine.amount);
  const phaseTotal = minimumApplies && minimumLine ? minimumLine.amount : discountedPhase;

  return { firstInvoice, phaseTotal, minimumApplies, months };
}
