import type {
  BillingDuration,
  BillingRepeat,
  BillingScheduleLabels,
  BillingScheduleLine,
  BillingScheduleLineInput,
  BillingTiming,
} from "./billing-schedule.types.js";

export const DURATION_MONTHS: Record<BillingDuration, number> = {
  milestone: 0,
  "1m": 1,
  "3m": 3,
  "6m": 6,
  "12m": 12,
};

export const DURATION_VALUES: readonly BillingDuration[] = ["milestone", "1m", "3m", "6m", "12m"];
export const REPEAT_VALUES: readonly BillingRepeat[] = ["once", "monthly", "quarterly", "yearly"];
export const TIMING_VALUES: readonly BillingTiming[] = ["advance", "arrears"];

export const DEFAULT_BILLING_SCHEDULE_LABELS: BillingScheduleLabels = {
  title: "创建计费排期",
  phasePlaceholder: "阶段名称",
  phaseAria: "阶段名称",
  startDate: "开始日期",
  selectDate: "选择日期",
  startDateAria: (formatted) => `开始日期：${formatted}`,
  duration: "持续周期",
  durationAria: (label) => `持续周期：${label}`,
  durationMenuAria: "持续周期选项",
  calendarDialogAria: "选择开始日期",
  prevMonth: "上个月",
  nextMonth: "下个月",
  calendarMonth: (year, month) => `${year}年${month}月`,
  weekdays: ["一", "二", "三", "四", "五", "六", "日"],
  tableAria: "计费明细",
  colItem: "项目",
  colRepeat: "重复周期",
  colPrice: "价格",
  colAction: "操作",
  emptyLines: "暂未添加计费项",
  addProduct: "添加产品",
  catalogAria: "产品目录",
  addDiscount: "添加折扣",
  addMinimum: "添加最低消费",
  discountLabel: "折扣",
  discountScope: "整个阶段",
  discountSuffix: "优惠",
  discountAria: "阶段折扣百分比",
  minimumLabel: "最低承诺消费",
  minimumScope: "每阶段",
  minimumSuffix: "保底",
  minimumAria: "最低承诺消费金额",
  removeItem: (label) => `移除 ${label}`,
  repeatButtonAria: (name, label) => `${name} 重复周期：${label}`,
  repeatMenuAria: (name) => `${name} 重复周期选项`,
  timingButtonAria: (name, label) => `${name} 计费时机：${label}`,
  timingMenuAria: (name) => `${name} 计费时机选项`,
  priceAria: (name) => `${name} 价格`,
  firstInvoice: "首期账单",
  phaseTotal: "阶段总计",
  phaseTotalMonths: (months) => `阶段总计（${months} 个月）`,
  minimumApplies: "适用最低消费",
  durationLabels: {
    milestone: "里程碑",
    "1m": "1 个月",
    "3m": "3 个月",
    "6m": "6 个月",
    "12m": "12 个月",
  },
  repeatLabels: {
    once: "一次性",
    monthly: "按月",
    quarterly: "按季",
    yearly: "按年",
  },
  repeatUnits: {
    once: "/ 次",
    monthly: "/ 月",
    quarterly: "/ 季",
    yearly: "/ 年",
  },
  timingLabels: {
    advance: "预付账单",
    arrears: "后付账单",
  },
};

export interface BillingView {
  currency: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  reduced: boolean;
  labels: BillingScheduleLabels;
  formatValue: (amount: number) => string;
  formatDate: (iso: string) => string;
}

export function normalizeLines(
  inputs?: readonly BillingScheduleLineInput[],
): BillingScheduleLine[] {
  if (!inputs?.length) return [];
  return inputs.map((item, idx) => {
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

export function isValidIsoDate(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso);
}

export function parseIsoDate(iso: string): { y: number; m: number; d: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) {
    const now = new Date();
    return { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate() };
  }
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
  if (!isValidIsoDate(iso)) return "";
  const { y, m, d } = parseIsoDate(iso);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

export function formatFullDateAria(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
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
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function parseNumericText(raw: string): number {
  const cleaned = raw.replaceAll(/[^\d.]/g, "");
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? Math.max(0, val) : 0;
}

export function durationMonths(duration: BillingDuration): number {
  return DURATION_MONTHS[duration] ?? 0;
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
