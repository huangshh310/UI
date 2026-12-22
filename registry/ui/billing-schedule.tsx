// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Percent,
  Plus,
  Repeat,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const bsRoot =
  "@container/bs group/bs relative w-full max-w-[38rem] font-sans text-card-foreground";

export const bsFrame = [
  "relative overflow-visible rounded-2xl bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/bs:rounded-[20px] group-data-[surface=classic]/bs:bg-muted/55 group-data-[surface=classic]/bs:p-2 group-data-[surface=classic]/bs:shadow-none",
].join(" ");

export const bsInner = [
  "flex flex-col",
  "group-data-[surface=classic]/bs:rounded-[14px] group-data-[surface=classic]/bs:bg-card group-data-[surface=classic]/bs:ring-1 group-data-[surface=classic]/bs:ring-border/75",
].join(" ");

export const bsFieldBtn = [
  "m-0 flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border/85 bg-card px-3 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const bsMenuPanel = [
  "absolute z-30 mt-1.5 min-w-[11rem] rounded-xl border border-border/85 bg-popover p-1 text-popover-foreground shadow-[var(--ui-shadow-md)]",
].join(" ");

export const bsActionBtn = [
  "m-0 inline-flex h-8 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border/85 bg-card px-2.5 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-card",
].join(" ");
export type BillingScheduleSurface = "clean" | "classic";

export type BillingDuration = "milestone" | "1m" | "3m" | "6m" | "12m";

export type BillingRepeat = "once" | "monthly" | "quarterly" | "yearly";

export type BillingTiming = "advance" | "arrears";

export interface BillingCatalogItem {
  name: string;
  repeat: BillingRepeat;
  price: number;
}

export interface BillingProductLine {
  id: string;
  kind: "product";
  name: string;
  repeat: BillingRepeat;
  price: number;
  billed: BillingTiming;
}

export interface BillingDiscountLine {
  id: string;
  kind: "discount";
  percent: number;
}

export interface BillingMinimumLine {
  id: string;
  kind: "minimum";
  amount: number;
}

export type BillingScheduleLine = BillingProductLine | BillingDiscountLine | BillingMinimumLine;

export type BillingScheduleLineInput =
  | (Omit<BillingProductLine, "id" | "billed"> & { id?: string; billed?: BillingTiming })
  | (Omit<BillingDiscountLine, "id"> & { id?: string })
  | (Omit<BillingMinimumLine, "id"> & { id?: string });

export interface BillingScheduleValue {
  phase: string;
  start: string;
  duration: BillingDuration;
  lines: BillingScheduleLine[];
}

export interface BillingScheduleDefaultValue {
  phase?: string;
  start?: string;
  duration?: BillingDuration;
  lines?: readonly BillingScheduleLineInput[];
}

export interface BillingScheduleLabels {
  title: string;
  phasePlaceholder: string;
  phaseAria: string;
  startDate: string;
  selectDate: string;
  startDateAria: (formatted: string) => string;
  duration: string;
  durationAria: (label: string) => string;
  durationMenuAria: string;
  calendarDialogAria: string;
  prevMonth: string;
  nextMonth: string;
  calendarMonth: (year: number, month: number) => string;
  weekdays: readonly [string, string, string, string, string, string, string];
  tableAria: string;
  colItem: string;
  colRepeat: string;
  colPrice: string;
  colAction: string;
  emptyLines: string;
  addProduct: string;
  catalogAria: string;
  addDiscount: string;
  addMinimum: string;
  discountLabel: string;
  discountScope: string;
  discountSuffix: string;
  discountAria: string;
  minimumLabel: string;
  minimumScope: string;
  minimumSuffix: string;
  minimumAria: string;
  removeItem: (label: string) => string;
  repeatButtonAria: (name: string, label: string) => string;
  repeatMenuAria: (name: string) => string;
  timingButtonAria: (name: string, label: string) => string;
  timingMenuAria: (name: string) => string;
  priceAria: (name: string) => string;
  firstInvoice: string;
  phaseTotal: string;
  phaseTotalMonths: (months: number) => string;
  minimumApplies: string;
  durationLabels: Record<BillingDuration, string>;
  repeatLabels: Record<BillingRepeat, string>;
  repeatUnits: Record<BillingRepeat, string>;
  timingLabels: Record<BillingTiming, string>;
}

export interface BillingScheduleProps extends Omit<
  ComponentProps<"div">,
  "children" | "onChange" | "title" | "defaultValue"
> {
  /** 卡片或外托盘标题 */
  title?: ReactNode;
  /** 货币符号 */
  currency?: string;
  /** 可选产品目录；未提供或为空时不渲染「添加产品」入口 */
  catalog?: readonly BillingCatalogItem[];
  /** 受控的排期值 */
  value?: BillingScheduleValue;
  /** 非受控的初始排期值 */
  defaultValue?: BillingScheduleDefaultValue;
  /** 任意字段或计费行变更时触发 */
  onValueChange?: (schedule: BillingScheduleValue) => void;
  /** 视觉表面 */
  surface?: BillingScheduleSurface;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 外部表单校验错误提示 */
  error?: ReactNode;
  /** 覆盖金额数值格式化 */
  formatValue?: (amount: number) => string;
  /** 覆盖日期展示格式化（接收 yyyy-mm-dd） */
  formatDate?: (iso: string) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BillingScheduleLabels>;
}
const DAY_DELTAS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

function nextIsoFromCalendarKey(iso: string, key: string, shift: boolean): string | null {
  if (Object.hasOwn(DAY_DELTAS, key)) return shiftCalendarDay(iso, DAY_DELTAS[key]!);
  if (key === "PageUp") return shiftCalendarMonth(iso, shift ? -12 : -1);
  if (key === "PageDown") return shiftCalendarMonth(iso, shift ? 12 : 1);
  if (key === "Home" || key === "End") {
    const { y, m, d } = parseIsoDate(iso);
    const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
    return shiftCalendarDay(iso, key === "Home" ? -dow : 6 - dow);
  }
  return null;
}

function CalendarHeader({
  viewY,
  viewM,
  labels,
  onPrev,
  onNext,
}: {
  viewY: number;
  viewM: number;
  labels: BillingScheduleLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  const navBtn =
    "m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
  return (
    <div className="mb-2 flex items-center justify-between px-1">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {labels.calendarMonth(viewY, viewM)}
      </span>
      <div className="flex items-center gap-0.5">
        <button aria-label={labels.prevMonth} className={navBtn} onClick={onPrev} type="button">
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button aria-label={labels.nextMonth} className={navBtn} onClick={onNext} type="button">
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function CalendarDaysGrid({
  viewY,
  viewM,
  value,
  focusedIso,
  onCellKeyDown,
  onPick,
}: {
  viewY: number;
  viewM: number;
  value: string;
  focusedIso: string;
  onCellKeyDown: (e: KeyboardEvent<HTMLButtonElement>, iso: string) => void;
  onPick: (iso: string) => void;
}) {
  const cells = buildCalendarGrid(viewY, viewM);
  return (
    <div className="grid grid-cols-7 gap-y-0.5 text-center">
      {cells.map((cell) => {
        const selected = cell.iso === value;
        return (
          <button
            key={cell.iso}
            type="button"
            aria-label={formatFullDateAria(cell.iso)}
            aria-pressed={selected}
            tabIndex={cell.iso === focusedIso ? 0 : -1}
            onKeyDown={(e) => onCellKeyDown(e, cell.iso)}
            onClick={() => onPick(cell.iso)}
            className={cn(
              "m-0 mx-auto inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              selected
                ? "bg-foreground font-semibold text-background"
                : cell.inMonth
                  ? "bg-transparent font-medium text-popover-foreground hover:bg-muted"
                  : "bg-transparent text-muted-foreground hover:bg-muted/60",
            )}
          >
            {cell.day}
          </button>
        );
      })}
    </div>
  );
}

function useCalendarNavigation(value: string) {
  const [view, setView] = useState(() => {
    const p = parseIsoDate(value);
    return { y: p.y, m: p.m };
  });
  const [focusedIso, setFocusedIso] = useState(() => {
    if (isValidIsoDate(value)) return value;
    const p = parseIsoDate(value);
    return toIsoDate(p.y, p.m, p.d);
  });
  const shiftView = (delta: number) => {
    const base = `${String(view.y).padStart(4, "0")}-${String(view.m).padStart(2, "0")}-01`;
    const next = parseIsoDate(shiftCalendarMonth(base, delta));
    setView({ y: next.y, m: next.m });
  };
  const handleCellKey = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const nextIso = nextIsoFromCalendarKey(iso, e.key, e.shiftKey);
    if (!nextIso) return;
    e.preventDefault();
    const np = parseIsoDate(nextIso);
    setView({ y: np.y, m: np.m });
    setFocusedIso(nextIso);
  };
  return { view, focusedIso, shiftView, handleCellKey };
}

function CalendarDialogContent({
  value,
  labels,
  onSelect,
  onClose,
}: {
  value: string;
  labels: BillingScheduleLabels;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  const nav = useCalendarNavigation(value);
  return (
    <dialog
      open
      aria-label={labels.calendarDialogAria}
      className="inset-auto start-0 top-full z-30 m-0 mt-1.5 w-[16.5rem] rounded-xl border border-border/85 bg-popover p-3 text-popover-foreground shadow-[var(--ui-shadow-md)]"
    >
      <CalendarHeader
        labels={labels}
        onNext={() => nav.shiftView(1)}
        onPrev={() => nav.shiftView(-1)}
        viewM={nav.view.m}
        viewY={nav.view.y}
      />
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {labels.weekdays.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <CalendarDaysGrid
        focusedIso={nav.focusedIso}
        onCellKeyDown={nav.handleCellKey}
        onPick={(iso) => {
          onSelect(iso);
          onClose();
        }}
        value={value}
        viewM={nav.view.m}
        viewY={nav.view.y}
      />
    </dialog>
  );
}

function StartDateCalendar({
  open,
  value,
  labels,
  onSelect,
  onClose,
}: {
  open: boolean;
  value: string;
  labels: BillingScheduleLabels;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <CalendarDialogContent labels={labels} onClose={onClose} onSelect={onSelect} value={value} />
  );
}
function useDismissLayer(
  open: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef, onClose]);
}

interface ListboxOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
}

function handleMenuKey(
  e: KeyboardEvent<HTMLDivElement>,
  count: number,
  activeIdx: number,
  setActiveIdx: (next: number) => void,
  onPickIndex: (idx: number) => void,
) {
  const keyMap: Record<string, number> = {
    ArrowDown: (activeIdx + 1) % count,
    ArrowUp: (activeIdx - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  if (Object.hasOwn(keyMap, e.key)) {
    e.preventDefault();
    setActiveIdx(keyMap[e.key]!);
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    onPickIndex(activeIdx);
  }
}

function MenuOptionRow<T extends string>({
  opt,
  active,
  highlighted,
  onHover,
  onPick,
}: {
  opt: ListboxOption<T>;
  active: boolean;
  highlighted: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        highlighted ? "bg-muted text-foreground" : "bg-transparent text-popover-foreground",
      )}
      onClick={onPick}
      onMouseEnter={onHover}
      type="button"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{opt.label}</span>
        {opt.sublabel ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{opt.sublabel}</span>
        ) : null}
      </span>
      {active ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" /> : null}
    </button>
  );
}

function useMenuPanelFocus<T extends string>(
  options: readonly ListboxOption<T>[],
  selectedValue?: T,
) {
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === selectedValue),
    ),
  );
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panelRef.current?.focus();
  }, []);
  return { focusIdx, setFocusIdx, panelRef };
}

interface MenuListboxInnerProps<T extends string> {
  options: readonly ListboxOption<T>[];
  selectedValue?: T;
  align: "start" | "end";
  placement: "bottom" | "top";
  ariaLabel: string;
  onSelect: (val: T) => void;
  onClose: () => void;
}

function MenuListboxInner<T extends string>(p: MenuListboxInnerProps<T>) {
  const reduced = Boolean(useReducedMotion());
  const { focusIdx, setFocusIdx, panelRef } = useMenuPanelFocus(p.options, p.selectedValue);
  const pickAt = (idx: number) => {
    const target = p.options[idx];
    if (target) p.onSelect(target.value);
    p.onClose();
  };

  return (
    <motion.div
      ref={panelRef}
      aria-label={p.ariaLabel}
      tabIndex={-1}
      initial={reduced ? false : { opacity: 0, scale: 0.96, y: p.placement === "top" ? 4 : -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14, ease: "easeOut" }}
      onKeyDown={(e) => handleMenuKey(e, p.options.length, focusIdx, setFocusIdx, pickAt)}
      className={cn(
        bsMenuPanel,
        p.align === "end" ? "end-0" : "start-0",
        p.placement === "top" ? "bottom-full mb-1.5 mt-0" : "top-full",
        "focus:outline-none",
      )}
    >
      {p.options.map((opt, idx) => (
        <MenuOptionRow
          active={opt.value === p.selectedValue}
          highlighted={idx === focusIdx}
          key={opt.value}
          onHover={() => setFocusIdx(idx)}
          onPick={() => pickAt(idx)}
          opt={opt}
        />
      ))}
    </motion.div>
  );
}

function MenuListbox<T extends string>({
  open,
  options,
  selectedValue,
  align = "start",
  placement = "bottom",
  ariaLabel,
  onSelect,
  onClose,
}: {
  open: boolean;
  options: readonly ListboxOption<T>[];
  selectedValue?: T;
  align?: "start" | "end";
  placement?: "bottom" | "top";
  ariaLabel: string;
  onSelect: (val: T) => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <MenuListboxInner
          align={align}
          ariaLabel={ariaLabel}
          onClose={onClose}
          onSelect={onSelect}
          options={options}
          placement={placement}
          selectedValue={selectedValue}
        />
      ) : null}
    </AnimatePresence>
  );
}

function DropdownTriggerSlot({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDismissLayer(open, ref, onClose);
  return (
    <div ref={ref} className="relative">
      {children}
    </div>
  );
}
const DURATION_MONTHS: Record<BillingDuration, number> = {
  milestone: 0,
  "1m": 1,
  "3m": 3,
  "6m": 6,
  "12m": 12,
};

const DURATION_VALUES: readonly BillingDuration[] = ["milestone", "1m", "3m", "6m", "12m"];
const REPEAT_VALUES: readonly BillingRepeat[] = ["once", "monthly", "quarterly", "yearly"];
const TIMING_VALUES: readonly BillingTiming[] = ["advance", "arrears"];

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

interface BillingView {
  currency: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  reduced: boolean;
  labels: BillingScheduleLabels;
  formatValue: (amount: number) => string;
  formatDate: (iso: string) => string;
}

function normalizeLines(inputs?: readonly BillingScheduleLineInput[]): BillingScheduleLine[] {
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

function isValidIsoDate(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso);
}

function parseIsoDate(iso: string): { y: number; m: number; d: number } {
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

function toIsoDate(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function addMonthsInclusive(iso: string, months: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const targetZeroMonth = m - 1 + months;
  const targetYear = y + Math.floor(targetZeroMonth / 12);
  const targetMonth = ((targetZeroMonth % 12) + 12) % 12;
  const maxDayInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, maxDayInMonth);
  const endDate = new Date(Date.UTC(targetYear, targetMonth, clampedDay - 1));
  return toIsoDate(endDate.getUTCFullYear(), endDate.getUTCMonth() + 1, endDate.getUTCDate());
}

function shiftCalendarDay(iso: string, deltaDays: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const next = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return toIsoDate(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

function shiftCalendarMonth(iso: string, deltaMonths: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const total = m - 1 + deltaMonths;
  const nextY = y + Math.floor(total / 12);
  const nextM = (((total % 12) + 12) % 12) + 1;
  const maxD = new Date(Date.UTC(nextY, nextM, 0)).getUTCDate();
  return toIsoDate(nextY, nextM, Math.min(d, maxD));
}

function formatShortDate(iso: string): string {
  if (!isValidIsoDate(iso)) return "";
  const { y, m, d } = parseIsoDate(iso);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

function formatFullDateAria(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

function buildCalendarGrid(year: number, month: number): CalendarCell[] {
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

function formatAmount(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

function parseNumericText(raw: string): number {
  const cleaned = raw.replaceAll(/[^\d.]/g, "");
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? Math.max(0, val) : 0;
}

function durationMonths(duration: BillingDuration): number {
  return DURATION_MONTHS[duration] ?? 0;
}

function lineOccurrences(repeat: BillingRepeat, months: number): number {
  if (months <= 0 || repeat === "once") return 1;
  if (repeat === "monthly") return months;
  if (repeat === "quarterly") return Math.max(1, Math.ceil(months / 3));
  return Math.max(1, months / 12);
}

function computeBillingTotals(lines: readonly BillingScheduleLine[], duration: BillingDuration) {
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
interface InlineNumericInputProps {
  value: number;
  ariaLabel: string;
  disabled: boolean;
  readOnly: boolean;
  format: (n: number) => string;
  onCommit: (next: number) => void;
}

function InlineNumericInput(p: InlineNumericInputProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const shown = editing ? draft : p.format(p.value);
  const commit = () => {
    setEditing(false);
    if (!p.disabled && !p.readOnly) p.onCommit(parseNumericText(draft));
  };

  return (
    <span className="inline-grid items-center">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 px-1 py-0.5 text-xs font-semibold tabular-nums whitespace-pre"
      >
        {shown || "0"}
      </span>
      <input
        aria-label={p.ariaLabel}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-right text-xs font-semibold tabular-nums text-card-foreground transition-colors hover:border-border/80 focus:border-border focus:bg-muted/40 focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        disabled={p.disabled}
        inputMode="decimal"
        onBlur={commit}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          if (p.readOnly) return;
          setDraft(p.format(p.value));
          setEditing(true);
          e.currentTarget.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        readOnly={p.readOnly}
        size={1}
        type="text"
        value={shown}
      />
    </span>
  );
}

function RemoveLineButton({
  ariaLabel,
  view,
  onRemove,
}: {
  ariaLabel: string;
  view: BillingView;
  onRemove: () => void;
}) {
  if (view.readOnly) return null;
  return (
    <button
      aria-label={ariaLabel}
      className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground opacity-55 transition-all hover:bg-muted hover:text-foreground group-hover/row:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35"
      disabled={view.disabled}
      onClick={onRemove}
      type="button"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  );
}

function AnimatedLineRow({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  return (
    <motion.tr
      animate={{ opacity: 1, y: 0 }}
      className="group/row border-b border-border/60 transition-colors hover:bg-muted/35 last:border-b-0"
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      transition={reduced ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
    >
      {children}
    </motion.tr>
  );
}
function ProductRepeatCell({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = view.labels.repeatLabels[line.repeat];
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={view.labels.repeatButtonAria(line.name, label)}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        disabled={view.disabled || view.readOnly}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Repeat aria-hidden="true" className="size-3" />
        <span>{label}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingRepeat>
        ariaLabel={view.labels.repeatMenuAria(line.name)}
        onClose={() => setOpen(false)}
        onSelect={(repeat) => onUpdate({ repeat })}
        open={open}
        options={REPEAT_VALUES.map((v) => ({ value: v, label: view.labels.repeatLabels[v] }))}
        selectedValue={line.repeat}
      />
    </DropdownTriggerSlot>
  );
}

function ProductTimingMenu({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const tLabel = view.labels.timingLabels[line.billed];
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={view.labels.timingButtonAria(line.name, tLabel)}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        disabled={view.disabled || view.readOnly}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span>{tLabel}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingTiming>
        align="end"
        ariaLabel={view.labels.timingMenuAria(line.name)}
        onClose={() => setOpen(false)}
        onSelect={(billed) => onUpdate({ billed })}
        open={open}
        options={TIMING_VALUES.map((v) => ({ value: v, label: view.labels.timingLabels[v] }))}
        selectedValue={line.billed}
      />
    </DropdownTriggerSlot>
  );
}

function ProductPriceCell({
  line,
  view,
  onUpdate,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="flex items-center justify-end gap-0.5">
        <span className="text-xs font-semibold text-card-foreground">{view.currency}</span>
        <InlineNumericInput
          ariaLabel={view.labels.priceAria(line.name)}
          disabled={view.disabled}
          format={view.formatValue}
          onCommit={(price) => onUpdate({ price })}
          readOnly={view.readOnly}
          value={line.price}
        />
        <span className="ml-0.5 text-[11px] text-muted-foreground">
          {view.labels.repeatUnits[line.repeat]}
        </span>
      </div>
      <ProductTimingMenu line={line} onUpdate={onUpdate} view={view} />
    </div>
  );
}

function ProductLineRow({
  line,
  view,
  onUpdate,
  onRemove,
}: {
  line: BillingProductLine;
  view: BillingView;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        {line.name}
      </td>
      <td className="hidden py-3 px-2 align-middle @min-[28rem]/bs:table-cell">
        <ProductRepeatCell line={line} onUpdate={onUpdate} view={view} />
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <ProductPriceCell line={line} onUpdate={onUpdate} view={view} />
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(line.name)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}

interface DiscountRowProps {
  line: BillingDiscountLine;
  view: BillingView;
  onUpdate: (percent: number) => void;
  onRemove: () => void;
}

function DiscountLineRow({ line, view, onUpdate, onRemove }: DiscountRowProps) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Percent className="size-3" />
        </span>
        {view.labels.discountLabel}
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        {view.labels.discountScope}
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <InlineNumericInput
            ariaLabel={view.labels.discountAria}
            disabled={view.disabled}
            format={(n) => String(Math.min(100, Math.round(n)))}
            onCommit={(n) => onUpdate(Math.min(100, Math.round(n)))}
            readOnly={view.readOnly}
            value={line.percent}
          />
          <span className="text-xs font-semibold text-card-foreground">%</span>
          <span className="ml-0.5 text-[11px] text-muted-foreground">
            {view.labels.discountSuffix}
          </span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(view.labels.discountLabel)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}

interface MinimumRowProps {
  line: BillingMinimumLine;
  view: BillingView;
  onUpdate: (amount: number) => void;
  onRemove: () => void;
}

function MinimumLineRow({ line, view, onUpdate, onRemove }: MinimumRowProps) {
  return (
    <AnimatedLineRow reduced={view.reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Layers className="size-3" />
        </span>
        {view.labels.minimumLabel}
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        {view.labels.minimumScope}
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <span className="text-xs font-semibold text-card-foreground">{view.currency}</span>
          <InlineNumericInput
            ariaLabel={view.labels.minimumAria}
            disabled={view.disabled}
            format={view.formatValue}
            onCommit={onUpdate}
            readOnly={view.readOnly}
            value={line.amount}
          />
          <span className="ml-0.5 text-[11px] text-muted-foreground">
            {view.labels.minimumSuffix}
          </span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton
          ariaLabel={view.labels.removeItem(view.labels.minimumLabel)}
          onRemove={onRemove}
          view={view}
        />
      </td>
    </AnimatedLineRow>
  );
}
function PhaseNameInput({
  phase,
  view,
  onPhaseChange,
}: {
  phase: string;
  view: BillingView;
  onPhaseChange: (next: string) => void;
}) {
  return (
    <span className="inline-grid items-center">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 px-1 py-0.5 font-semibold whitespace-pre"
      >
        {phase || view.labels.phasePlaceholder}
      </span>
      <input
        aria-label={view.labels.phaseAria}
        className="col-start-1 row-start-1 w-full min-w-0 rounded px-1 py-0.5 font-semibold text-card-foreground placeholder:font-normal placeholder:text-muted-foreground transition-colors hover:bg-muted/60 focus:bg-muted/60 focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
        disabled={view.disabled}
        onChange={(e) => onPhaseChange(e.target.value)}
        placeholder={view.labels.phasePlaceholder}
        readOnly={view.readOnly}
        required={view.required}
        size={1}
        type="text"
        value={phase}
      />
    </span>
  );
}

function PhaseSummaryLine({
  phase,
  start,
  duration,
  view,
  onPhaseChange,
}: {
  phase: string;
  start: string;
  duration: BillingDuration;
  view: BillingView;
  onPhaseChange: (next: string) => void;
}) {
  const months = durationMonths(duration);
  const hasStart = isValidIsoDate(start);
  const startLabel = hasStart ? view.formatDate(start) : view.labels.selectDate;
  const endLabel =
    hasStart && months > 0
      ? view.formatDate(addMonthsInclusive(start, months))
      : view.labels.durationLabels[duration];

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <PhaseNameInput onPhaseChange={onPhaseChange} phase={phase} view={view} />
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <span className="tabular-nums text-muted-foreground">{startLabel}</span>
      <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />
      <motion.span
        key={endLabel}
        animate={{ opacity: 1 }}
        className="tabular-nums text-muted-foreground"
        initial={view.reduced ? false : { opacity: 0 }}
        transition={view.reduced ? { duration: 0 } : { duration: 0.18 }}
      >
        {endLabel}
      </motion.span>
    </div>
  );
}

function StartDateField(p: { start: string; view: BillingView; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const formatted = isValidIsoDate(p.start) ? p.view.formatDate(p.start) : p.view.labels.selectDate;
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.view.labels.startDate}
      </span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={p.view.labels.startDateAria(formatted)}
          className={bsFieldBtn}
          disabled={p.view.disabled || p.view.readOnly}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span className="tabular-nums">{formatted}</span>
          <Calendar aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <StartDateCalendar
          labels={p.view.labels}
          onClose={() => setOpen(false)}
          onSelect={p.onChange}
          open={open}
          value={p.start}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function DurationField(p: {
  duration: BillingDuration;
  view: BillingView;
  onChange: (next: BillingDuration) => void;
}) {
  const [open, setOpen] = useState(false);
  const dLabel = p.view.labels.durationLabels[p.duration];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.view.labels.duration}
      </span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-label={p.view.labels.durationAria(dLabel)}
          className={bsFieldBtn}
          disabled={p.view.disabled || p.view.readOnly}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span>{dLabel}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <MenuListbox<BillingDuration>
          ariaLabel={p.view.labels.durationMenuAria}
          onClose={() => setOpen(false)}
          onSelect={p.onChange}
          open={open}
          options={DURATION_VALUES.map((v) => ({
            value: v,
            label: p.view.labels.durationLabels[v],
          }))}
          selectedValue={p.duration}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function ScheduleControlsGrid(p: {
  start: string;
  duration: BillingDuration;
  view: BillingView;
  onStartChange: (iso: string) => void;
  onDurationChange: (next: BillingDuration) => void;
}) {
  return (
    <div
      data-slot="billing-schedule-controls"
      className="grid grid-cols-1 gap-3 px-4 pt-3 pb-3.5 @min-[26rem]/bs:grid-cols-2 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:mt-2 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3"
    >
      <StartDateField onChange={p.onStartChange} start={p.start} view={p.view} />
      <DurationField duration={p.duration} onChange={p.onDurationChange} view={p.view} />
    </div>
  );
}

function AddProductButton({
  catalog,
  view,
  onAddProduct,
}: {
  catalog: readonly BillingCatalogItem[];
  view: BillingView;
  onAddProduct: (item: BillingCatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  if (catalog.length === 0) return null;
  const options = catalog.map((item, idx) => ({
    value: String(idx),
    label: item.name,
    sublabel: `${view.currency}${view.formatValue(item.price)} · ${view.labels.repeatLabels[item.repeat]}`,
  }));
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        className={bsActionBtn}
        disabled={view.disabled}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{view.labels.addProduct}</span>
      </button>
      <MenuListbox
        ariaLabel={view.labels.catalogAria}
        onClose={() => setOpen(false)}
        onSelect={(val) => {
          const item = catalog[Number(val)];
          if (item) onAddProduct(item);
        }}
        open={open}
        options={options}
        placement="top"
      />
    </DropdownTriggerSlot>
  );
}

function ScheduleActionBar(p: {
  catalog: readonly BillingCatalogItem[];
  view: BillingView;
  hasDiscount: boolean;
  hasMinimum: boolean;
  onAddProduct: (item: BillingCatalogItem) => void;
  onAddDiscount: () => void;
  onAddMinimum: () => void;
}) {
  if (p.view.readOnly) return null;
  return (
    <div
      data-slot="billing-schedule-actions"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:my-3 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:border-t-0 group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3 group-data-[surface=classic]/bs:py-2.5"
    >
      <AddProductButton catalog={p.catalog} onAddProduct={p.onAddProduct} view={p.view} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={bsActionBtn}
          disabled={p.view.disabled || p.hasDiscount}
          onClick={p.onAddDiscount}
          type="button"
        >
          <Percent aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.view.labels.addDiscount}</span>
        </button>
        <button
          className={bsActionBtn}
          disabled={p.view.disabled || p.hasMinimum}
          onClick={p.onAddMinimum}
          type="button"
        >
          <Layers aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.view.labels.addMinimum}</span>
        </button>
      </div>
    </div>
  );
}

function TotalsFooter({
  view,
  totals,
  classic,
}: {
  view: BillingView;
  totals: ReturnType<typeof computeBillingTotals>;
  classic: boolean;
}) {
  const phaseLabel =
    totals.months > 0 ? view.labels.phaseTotalMonths(totals.months) : view.labels.phaseTotal;
  return (
    <div
      aria-live="polite"
      data-slot="billing-schedule-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums",
        classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-3",
      )}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{view.labels.firstInvoice}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {view.currency}
          {view.formatValue(totals.firstInvoice)}
        </strong>
      </div>
      {totals.minimumApplies ? (
        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-trail-strong ring-1 ring-trail-strong/35">
          {view.labels.minimumApplies}
        </span>
      ) : null}
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{phaseLabel}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {view.currency}
          {view.formatValue(totals.phaseTotal)}
        </strong>
      </div>
    </div>
  );
}
let nextLineSeq = 100;
function allocateLineId() {
  nextLineSeq += 1;
  return `bs-item-${nextLineSeq}`;
}

function createLineMutations(
  updateLines: (fn: (prev: BillingScheduleLine[]) => BillingScheduleLine[]) => void,
) {
  return {
    addProduct: (item: BillingCatalogItem) =>
      updateLines((prev) => [
        ...prev,
        {
          id: allocateLineId(),
          kind: "product",
          name: item.name,
          repeat: item.repeat,
          price: item.price,
          billed: "advance",
        },
      ]),
    addDiscount: () =>
      updateLines((prev) => [...prev, { id: allocateLineId(), kind: "discount", percent: 10 }]),
    addMinimum: () =>
      updateLines((prev) => [...prev, { id: allocateLineId(), kind: "minimum", amount: 10000 }]),
    removeLine: (id: string) => updateLines((prev) => prev.filter((l) => l.id !== id)),
    updateProduct: (id: string, patch: Partial<BillingProductLine>) =>
      updateLines((prev) =>
        prev.map((l) => (l.id === id && l.kind === "product" ? { ...l, ...patch } : l)),
      ),
    updateDiscount: (id: string, percent: number) =>
      updateLines((prev) =>
        prev.map((l) => (l.id === id && l.kind === "discount" ? { ...l, percent } : l)),
      ),
    updateMinimum: (id: string, amount: number) =>
      updateLines((prev) =>
        prev.map((l) => (l.id === id && l.kind === "minimum" ? { ...l, amount } : l)),
      ),
  };
}

function initialScheduleValue(raw: BillingScheduleProps): BillingScheduleValue {
  const d = raw.defaultValue;
  return {
    phase: d?.phase ?? "",
    start: d?.start ?? "",
    duration: d?.duration ?? "milestone",
    lines: normalizeLines(d?.lines),
  };
}

function useScheduleController(raw: BillingScheduleProps) {
  const [inner, setInner] = useState<BillingScheduleValue>(() => initialScheduleValue(raw));
  const controlled = raw.value !== undefined;
  const current = raw.value ?? inner;
  const locked = Boolean(raw.disabled || raw.readOnly);

  const commit = (next: BillingScheduleValue) => {
    if (locked) return;
    if (!controlled) setInner(next);
    raw.onValueChange?.(next);
  };

  const updatePhase = (phase: string) => commit({ ...current, phase });
  const updateStart = (start: string) => commit({ ...current, start });
  const updateDuration = (duration: BillingDuration) => commit({ ...current, duration });
  const updateLines = (updater: (prev: BillingScheduleLine[]) => BillingScheduleLine[]) =>
    commit({ ...current, lines: updater(current.lines) });

  return {
    ...current,
    updatePhase,
    updateStart,
    updateDuration,
    ...createLineMutations(updateLines),
  };
}
const NO_CATALOG: readonly BillingCatalogItem[] = [];

function stripBillingProps(raw: BillingScheduleProps) {
  const {
    title: _t,
    currency: _c,
    catalog: _ct,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    surface: _sf,
    disabled: _d,
    readOnly: _ro,
    required: _rq,
    error: _e,
    formatValue: _fv,
    formatDate: _fd,
    labels: _l,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function mergeLabels(custom?: Partial<BillingScheduleLabels>): BillingScheduleLabels {
  if (!custom) return DEFAULT_BILLING_SCHEDULE_LABELS;
  return {
    ...DEFAULT_BILLING_SCHEDULE_LABELS,
    ...custom,
    durationLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.durationLabels, ...custom.durationLabels },
    repeatLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.repeatLabels, ...custom.repeatLabels },
    repeatUnits: { ...DEFAULT_BILLING_SCHEDULE_LABELS.repeatUnits, ...custom.repeatUnits },
    timingLabels: { ...DEFAULT_BILLING_SCHEDULE_LABELS.timingLabels, ...custom.timingLabels },
  };
}

function renderScheduleLine(
  line: BillingScheduleLine,
  view: BillingView,
  ctrl: ReturnType<typeof useScheduleController>,
) {
  if (line.kind === "product") {
    return (
      <ProductLineRow
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(patch) => ctrl.updateProduct(line.id, patch)}
        view={view}
      />
    );
  }
  if (line.kind === "discount") {
    return (
      <DiscountLineRow
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(pct) => ctrl.updateDiscount(line.id, pct)}
        view={view}
      />
    );
  }
  return (
    <MinimumLineRow
      key={line.id}
      line={line}
      onRemove={() => ctrl.removeLine(line.id)}
      onUpdate={(amt) => ctrl.updateMinimum(line.id, amt)}
      view={view}
    />
  );
}

function ScheduleLinesTable({
  view,
  ctrl,
}: {
  view: BillingView;
  ctrl: ReturnType<typeof useScheduleController>;
}) {
  return (
    <div data-slot="billing-schedule-table" className="border-t border-border/70">
      <table aria-label={view.labels.tableAria} className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/70 text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
            <th className="py-2 pr-2 pl-4 font-medium">{view.labels.colItem}</th>
            <th className="hidden py-2 px-2 font-medium @min-[28rem]/bs:table-cell">
              {view.labels.colRepeat}
            </th>
            <th className="py-2 pr-1 pl-2 text-right font-medium">{view.labels.colPrice}</th>
            <th className="w-8 py-2 pr-2.5 pl-0">
              <span className="sr-only">{view.labels.colAction}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ctrl.lines.length === 0 ? (
            <tr>
              <td className="px-4 py-5 text-center text-xs text-muted-foreground" colSpan={4}>
                {view.labels.emptyLines}
              </td>
            </tr>
          ) : (
            <AnimatePresence initial={false}>
              {ctrl.lines.map((line) => renderScheduleLine(line, view, ctrl))}
            </AnimatePresence>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ScheduleHeaderBlock({
  classic,
  title,
  titleId,
  ctrl,
  view,
}: {
  classic: boolean;
  title: ReactNode;
  titleId: string;
  ctrl: ReturnType<typeof useScheduleController>;
  view: BillingView;
}) {
  return (
    <div data-slot="billing-schedule-header" className="flex flex-col gap-1 px-4 pt-4 pb-1">
      {!classic ? (
        <div
          id={titleId}
          className="text-[15px] leading-6 font-semibold tracking-tight text-card-foreground"
        >
          {title}
        </div>
      ) : null}
      <PhaseSummaryLine
        duration={ctrl.duration}
        onPhaseChange={ctrl.updatePhase}
        phase={ctrl.phase}
        start={ctrl.start}
        view={view}
      />
    </div>
  );
}

function useBillingView(raw: BillingScheduleProps): BillingView {
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(() => mergeLabels(raw.labels), [raw.labels]);
  return {
    currency: raw.currency ?? "$",
    disabled: Boolean(raw.disabled),
    readOnly: Boolean(raw.readOnly),
    required: Boolean(raw.required),
    reduced,
    labels,
    formatValue: raw.formatValue ?? formatAmount,
    formatDate: raw.formatDate ?? formatShortDate,
  };
}

function BillingErrorAlert({ id, error }: { id: string; error?: ReactNode }) {
  if (!error) return null;
  return (
    <p
      id={id}
      role="alert"
      data-slot="billing-schedule-error"
      className="m-0 mt-2 rounded-xl border border-solid border-destructive/40 bg-destructive/6 px-3 py-2 text-xs text-destructive"
    >
      {error}
    </p>
  );
}

function BillingCardFrame(p: {
  classic: boolean;
  invalid: boolean;
  title: ReactNode;
  titleId: string;
  catalog: readonly BillingCatalogItem[];
  ctrl: ReturnType<typeof useScheduleController>;
  view: BillingView;
}) {
  const totals = computeBillingTotals(p.ctrl.lines, p.ctrl.duration);
  return (
    <div className={cn(bsFrame, p.invalid && "ring-1 ring-destructive/60")}>
      {p.classic ? (
        <div id={p.titleId} className="px-2.5 pt-1 pb-2 text-sm font-semibold text-card-foreground">
          {p.title}
        </div>
      ) : null}
      <div className={bsInner}>
        <ScheduleHeaderBlock
          classic={p.classic}
          ctrl={p.ctrl}
          title={p.title}
          titleId={p.titleId}
          view={p.view}
        />
        <ScheduleControlsGrid
          duration={p.ctrl.duration}
          onDurationChange={p.ctrl.updateDuration}
          onStartChange={p.ctrl.updateStart}
          start={p.ctrl.start}
          view={p.view}
        />
        <ScheduleLinesTable ctrl={p.ctrl} view={p.view} />
        <ScheduleActionBar
          catalog={p.catalog}
          hasDiscount={p.ctrl.lines.some((l) => l.kind === "discount")}
          hasMinimum={p.ctrl.lines.some((l) => l.kind === "minimum")}
          onAddDiscount={p.ctrl.addDiscount}
          onAddMinimum={p.ctrl.addMinimum}
          onAddProduct={p.ctrl.addProduct}
          view={p.view}
        />
        {!p.classic ? <TotalsFooter classic={false} totals={totals} view={p.view} /> : null}
      </div>
      {p.classic ? <TotalsFooter classic totals={totals} view={p.view} /> : null}
    </div>
  );
}

export function BillingSchedule(raw: BillingScheduleProps) {
  const titleId = useId();
  const errorId = useId();
  const surface = raw.surface ?? "clean";
  const view = useBillingView(raw);
  const ctrl = useScheduleController(raw);
  const invalid = Boolean(raw.error);

  return (
    <div
      {...stripBillingProps(raw)}
      aria-labelledby={titleId}
      aria-invalid={invalid || undefined}
      aria-required={view.required || undefined}
      aria-describedby={invalid ? errorId : undefined}
      className={cn(bsRoot, raw.className)}
      data-slot="billing-schedule"
      data-surface={surface}
      data-disabled={view.disabled ? "" : undefined}
      data-readonly={view.readOnly ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
    >
      <BillingCardFrame
        catalog={raw.catalog ?? NO_CATALOG}
        classic={surface === "classic"}
        ctrl={ctrl}
        invalid={invalid}
        title={raw.title ?? view.labels.title}
        titleId={titleId}
        view={view}
      />
      <BillingErrorAlert error={raw.error} id={errorId} />
    </div>
  );
}
