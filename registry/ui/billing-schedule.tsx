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
  "transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const bsMenuPanel = [
  "absolute z-30 mt-1.5 min-w-[11rem] rounded-xl border border-border/85 bg-popover p-1 text-popover-foreground shadow-[var(--ui-shadow-md)]",
].join(" ");

export const bsActionBtn = [
  "m-0 inline-flex h-8 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border/85 bg-card px-2.5 text-xs font-medium text-card-foreground shadow-2xs",
  "transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export interface BillingScheduleProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  title?: string;
  phase?: string;
  currency?: string;
  catalog?: readonly BillingCatalogItem[];
  defaultLines?: readonly BillingScheduleLineInput[];
  defaultStart?: string;
  defaultDuration?: BillingDuration;
  onChange?: (schedule: BillingScheduleValue) => void;
  surface?: BillingScheduleSurface;
}
const WEEKDAY_HEADERS = ["一", "二", "三", "四", "五", "六", "日"] as const;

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
  onPrev,
  onNext,
}: {
  viewY: number;
  viewM: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const navBtn =
    "m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
  return (
    <div className="mb-2 flex items-center justify-between px-1">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {viewY}年{viewM}月
      </span>
      <div className="flex items-center gap-0.5">
        <button aria-label="上个月" className={navBtn} onClick={onPrev} type="button">
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button aria-label="下个月" className={navBtn} onClick={onNext} type="button">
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
              "m-0 mx-auto inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
  const [focusedIso, setFocusedIso] = useState(value);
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
  onSelect,
  onClose,
}: {
  value: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  const nav = useCalendarNavigation(value);
  return (
    <dialog
      open
      aria-label="选择开始日期"
      className="inset-auto start-0 top-full z-30 m-0 mt-1.5 w-[16.5rem] rounded-xl border border-border/85 bg-popover p-3 text-popover-foreground shadow-[var(--ui-shadow-md)]"
    >
      <CalendarHeader
        onNext={() => nav.shiftView(1)}
        onPrev={() => nav.shiftView(-1)}
        viewM={nav.view.m}
        viewY={nav.view.y}
      />
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
        {WEEKDAY_HEADERS.map((w) => (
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
  onSelect,
  onClose,
}: {
  open: boolean;
  value: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return <CalendarDialogContent onClose={onClose} onSelect={onSelect} value={value} />;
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
        "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
const DURATION_OPTIONS: readonly {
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

const REPEAT_OPTIONS: readonly {
  value: BillingRepeat;
  label: string;
  unit: string;
}[] = [
  { value: "once", label: "一次性", unit: "/ 次" },
  { value: "monthly", label: "按月", unit: "/ 月" },
  { value: "quarterly", label: "按季", unit: "/ 季" },
  { value: "yearly", label: "按年", unit: "/ 年" },
];

const TIMING_OPTIONS: readonly { value: BillingTiming; label: string }[] = [
  { value: "advance", label: "预付账单" },
  { value: "arrears", label: "后付账单" },
];

const DEFAULT_CATALOG: readonly BillingCatalogItem[] = [
  { name: "初始化部署费", repeat: "once", price: 4999 },
  { name: "平台企业版许可", repeat: "monthly", price: 1200 },
  { name: "高级技术支持", repeat: "monthly", price: 350 },
  { name: "扩展席位（10 席）", repeat: "monthly", price: 240 },
  { name: "上线培训工作坊", repeat: "once", price: 1500 },
];

const DEFAULT_LINES: readonly BillingScheduleLineInput[] = [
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

function normalizeLines(inputs?: readonly BillingScheduleLineInput[]): BillingScheduleLine[] {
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

function parseIsoDate(iso: string): { y: number; m: number; d: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return { y: 2026, m: 1, d: 1 };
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
  const { y, m, d } = parseIsoDate(iso);
  return `${y}年${m}月${d}日`;
}

function formatFullDateAria(iso: string): string {
  const { y, m, d } = parseIsoDate(iso);
  const wd = WEEKDAYS_ZH[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
  return `${y}年${m}月${d}日 ${wd}`;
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
  return safe.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseNumericText(raw: string): number {
  const cleaned = raw.replaceAll(/[^\d.]/g, "");
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) ? Math.max(0, val) : 0;
}

function durationMonths(duration: BillingDuration): number {
  return DURATION_OPTIONS.find((item) => item.value === duration)?.months ?? 0;
}

function durationLabel(duration: BillingDuration): string {
  return DURATION_OPTIONS.find((item) => item.value === duration)?.label ?? "里程碑";
}

function repeatMeta(repeat: BillingRepeat) {
  return REPEAT_OPTIONS.find((item) => item.value === repeat) ?? REPEAT_OPTIONS[0]!;
}

function timingLabel(timing: BillingTiming): string {
  return TIMING_OPTIONS.find((item) => item.value === timing)?.label ?? "预付账单";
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
function InlineNumericInput({
  value,
  ariaLabel,
  format,
  onCommit,
}: {
  value: number;
  ariaLabel: string;
  format: (n: number) => string;
  onCommit: (next: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const shown = editing ? draft : format(value);

  const commit = () => {
    setEditing(false);
    onCommit(parseNumericText(draft));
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
        aria-label={ariaLabel}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-right text-xs font-semibold tabular-nums text-card-foreground transition-colors hover:border-border/80 focus:border-border focus:bg-muted/40 focus:outline-2 focus:outline-offset-1 focus:outline-ring"
        inputMode="decimal"
        onBlur={commit}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => {
          setDraft(format(value));
          setEditing(true);
          e.currentTarget.select();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        size={1}
        type="text"
        value={shown}
      />
    </span>
  );
}

function RemoveLineButton({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      aria-label={`移除 ${label}`}
      className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground opacity-55 transition-all hover:bg-muted hover:text-foreground group-hover/row:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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
  onUpdate,
}: {
  line: BillingProductLine;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [open, setOpen] = useState(false);
  const rMeta = repeatMeta(line.repeat);
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        aria-label={`${line.name} 重复周期：${rMeta.label}`}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Repeat aria-hidden="true" className="size-3" />
        <span>{rMeta.label}</span>
        <ChevronDown aria-hidden="true" className="size-3" />
      </button>
      <MenuListbox<BillingRepeat>
        ariaLabel={`${line.name} 重复周期选项`}
        onClose={() => setOpen(false)}
        onSelect={(repeat) => onUpdate({ repeat })}
        open={open}
        options={REPEAT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        selectedValue={line.repeat}
      />
    </DropdownTriggerSlot>
  );
}

function ProductPriceCell({
  line,
  currency,
  unit,
  onUpdate,
}: {
  line: BillingProductLine;
  currency: string;
  unit: string;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
}) {
  const [timingOpen, setTimingOpen] = useState(false);
  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="flex items-center justify-end gap-0.5">
        <span className="text-xs font-semibold text-card-foreground">{currency}</span>
        <InlineNumericInput
          ariaLabel={`${line.name} 价格`}
          format={formatAmount}
          onCommit={(price) => onUpdate({ price })}
          value={line.price}
        />
        <span className="ml-0.5 text-[11px] text-muted-foreground">{unit}</span>
      </div>
      <DropdownTriggerSlot onClose={() => setTimingOpen(false)} open={timingOpen}>
        <button
          aria-expanded={timingOpen}
          aria-label={`${line.name} 计费时机：${timingLabel(line.billed)}`}
          className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent px-1 py-0.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={() => setTimingOpen((v) => !v)}
          type="button"
        >
          <span>{timingLabel(line.billed)}</span>
          <ChevronDown aria-hidden="true" className="size-3" />
        </button>
        <MenuListbox<BillingTiming>
          align="end"
          ariaLabel={`${line.name} 计费时机选项`}
          onClose={() => setTimingOpen(false)}
          onSelect={(billed) => onUpdate({ billed })}
          open={timingOpen}
          options={TIMING_OPTIONS}
          selectedValue={line.billed}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function ProductLineRow({
  line,
  currency,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingProductLine;
  currency: string;
  reduced: boolean;
  onUpdate: (patch: Partial<BillingProductLine>) => void;
  onRemove: () => void;
}) {
  const rMeta = repeatMeta(line.repeat);
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        {line.name}
      </td>
      <td className="hidden py-3 px-2 align-middle @min-[28rem]/bs:table-cell">
        <ProductRepeatCell line={line} onUpdate={onUpdate} />
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <ProductPriceCell currency={currency} line={line} onUpdate={onUpdate} unit={rMeta.unit} />
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label={line.name} onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}

function DiscountLineRow({
  line,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingDiscountLine;
  reduced: boolean;
  onUpdate: (percent: number) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Percent className="size-3" />
        </span>
        折扣
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        整个阶段
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <InlineNumericInput
            ariaLabel="阶段折扣百分比"
            format={(n) => String(Math.min(100, Math.round(n)))}
            onCommit={(n) => onUpdate(Math.min(100, Math.round(n)))}
            value={line.percent}
          />
          <span className="text-xs font-semibold text-card-foreground">%</span>
          <span className="ml-0.5 text-[11px] text-muted-foreground">优惠</span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label="折扣" onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}

function MinimumLineRow({
  line,
  currency,
  reduced,
  onUpdate,
  onRemove,
}: {
  line: BillingMinimumLine;
  currency: string;
  reduced: boolean;
  onUpdate: (amount: number) => void;
  onRemove: () => void;
}) {
  return (
    <AnimatedLineRow reduced={reduced}>
      <td className="py-3 pr-2 pl-4 align-middle text-xs font-semibold text-card-foreground">
        <span
          aria-hidden="true"
          className="mr-2 inline-flex size-5 items-center justify-center rounded-md bg-muted align-middle text-muted-foreground"
        >
          <Layers className="size-3" />
        </span>
        最低承诺消费
      </td>
      <td className="hidden py-3 px-2 align-middle text-xs text-muted-foreground @min-[28rem]/bs:table-cell">
        每阶段
      </td>
      <td className="py-2.5 pr-1 pl-2 text-right align-middle">
        <div className="flex items-center justify-end gap-0.5">
          <span className="text-xs font-semibold text-card-foreground">{currency}</span>
          <InlineNumericInput
            ariaLabel="最低承诺消费金额"
            format={formatAmount}
            onCommit={onUpdate}
            value={line.amount}
          />
          <span className="ml-0.5 text-[11px] text-muted-foreground">保底</span>
        </div>
      </td>
      <td className="w-8 py-2.5 pr-2.5 pl-0 text-right align-middle">
        <RemoveLineButton label="最低承诺消费" onRemove={onRemove} />
      </td>
    </AnimatedLineRow>
  );
}
function PhaseSummaryLine({
  phase,
  start,
  duration,
  reduced,
  onPhaseChange,
}: {
  phase: string;
  start: string;
  duration: BillingDuration;
  reduced: boolean;
  onPhaseChange: (next: string) => void;
}) {
  const months = durationMonths(duration);
  const endLabel = months > 0 ? formatShortDate(addMonthsInclusive(start, months)) : "里程碑";
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="inline-grid items-center">
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 px-1 py-0.5 font-semibold whitespace-pre"
        >
          {phase || "阶段名称"}
        </span>
        <input
          aria-label="阶段名称"
          className="col-start-1 row-start-1 w-full min-w-0 rounded px-1 py-0.5 font-semibold text-card-foreground transition-colors hover:bg-muted/60 focus:bg-muted/60 focus:outline-2 focus:outline-offset-1 focus:outline-ring"
          onChange={(e) => onPhaseChange(e.target.value)}
          size={1}
          type="text"
          value={phase}
        />
      </span>
      <span aria-hidden="true" className="text-muted-foreground">
        ·
      </span>
      <span className="tabular-nums text-muted-foreground">{formatShortDate(start)}</span>
      <ArrowRight aria-hidden="true" className="size-3 text-muted-foreground" />
      <motion.span
        key={endLabel}
        animate={{ opacity: 1 }}
        className="tabular-nums text-muted-foreground"
        initial={reduced ? false : { opacity: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.18 }}
      >
        {endLabel}
      </motion.span>
    </div>
  );
}

function StartDateField({ start, onChange }: { start: string; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">开始日期</span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={`开始日期：${formatShortDate(start)}`}
          className={bsFieldBtn}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span className="tabular-nums">{formatShortDate(start)}</span>
          <Calendar aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <StartDateCalendar
          onClose={() => setOpen(false)}
          onSelect={onChange}
          open={open}
          value={start}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function DurationField({
  duration,
  onChange,
}: {
  duration: BillingDuration;
  onChange: (next: BillingDuration) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">持续周期</span>
      <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
        <button
          aria-expanded={open}
          aria-label={`持续周期：${durationLabel(duration)}`}
          className={bsFieldBtn}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span>{durationLabel(duration)}</span>
          <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
        </button>
        <MenuListbox<BillingDuration>
          ariaLabel="持续周期选项"
          onClose={() => setOpen(false)}
          onSelect={onChange}
          open={open}
          options={DURATION_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          selectedValue={duration}
        />
      </DropdownTriggerSlot>
    </div>
  );
}

function ScheduleControlsGrid({
  start,
  duration,
  onStartChange,
  onDurationChange,
}: {
  start: string;
  duration: BillingDuration;
  onStartChange: (iso: string) => void;
  onDurationChange: (next: BillingDuration) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 px-4 pt-3 pb-3.5 @min-[26rem]/bs:grid-cols-2 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:mt-2 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3">
      <StartDateField onChange={onStartChange} start={start} />
      <DurationField duration={duration} onChange={onDurationChange} />
    </div>
  );
}

function AddProductButton({
  catalog,
  currency,
  onAddProduct,
}: {
  catalog: readonly BillingCatalogItem[];
  currency: string;
  onAddProduct: (item: BillingCatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const options = catalog.map((item, idx) => ({
    value: String(idx),
    label: item.name,
    sublabel: `${currency}${formatAmount(item.price)} · ${repeatMeta(item.repeat).label}`,
  }));
  return (
    <DropdownTriggerSlot onClose={() => setOpen(false)} open={open}>
      <button
        aria-expanded={open}
        className={bsActionBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>添加产品</span>
      </button>
      <MenuListbox
        ariaLabel="产品目录"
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

function ScheduleActionBar({
  catalog,
  currency,
  hasDiscount,
  hasMinimum,
  onAddProduct,
  onAddDiscount,
  onAddMinimum,
}: {
  catalog: readonly BillingCatalogItem[];
  currency: string;
  hasDiscount: boolean;
  hasMinimum: boolean;
  onAddProduct: (item: BillingCatalogItem) => void;
  onAddDiscount: () => void;
  onAddMinimum: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 group-data-[surface=classic]/bs:mx-3 group-data-[surface=classic]/bs:my-3 group-data-[surface=classic]/bs:rounded-xl group-data-[surface=classic]/bs:border-t-0 group-data-[surface=classic]/bs:bg-muted/45 group-data-[surface=classic]/bs:px-3 group-data-[surface=classic]/bs:py-2.5">
      <AddProductButton catalog={catalog} currency={currency} onAddProduct={onAddProduct} />
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={bsActionBtn}
          disabled={hasDiscount}
          onClick={onAddDiscount}
          type="button"
        >
          <Percent aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>添加折扣</span>
        </button>
        <button className={bsActionBtn} disabled={hasMinimum} onClick={onAddMinimum} type="button">
          <Layers aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>添加最低消费</span>
        </button>
      </div>
    </div>
  );
}

function TotalsFooter({
  currency,
  totals,
  classic,
}: {
  currency: string;
  totals: ReturnType<typeof computeBillingTotals>;
  classic: boolean;
}) {
  const phaseLabel = totals.months > 0 ? `阶段总计（${totals.months} 个月）` : "阶段总计";
  return (
    <div
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums",
        classic ? "px-2.5 pt-2.5 pb-1" : "border-t border-border/70 px-4 py-3",
      )}
    >
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">首期账单</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {currency}
          {formatAmount(totals.firstInvoice)}
        </strong>
      </div>
      {totals.minimumApplies ? (
        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-medium text-trail-strong ring-1 ring-trail-strong/35">
          适用最低消费
        </span>
      ) : null}
      <div className="flex items-baseline gap-2">
        <span className="text-muted-foreground">{phaseLabel}</span>
        <strong className="text-sm font-semibold text-card-foreground">
          {currency}
          {formatAmount(totals.phaseTotal)}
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

function useScheduleController(raw: BillingScheduleProps) {
  const [phase, setPhase] = useState(raw.phase ?? "实施部署阶段");
  const [start, setStart] = useState(raw.defaultStart ?? "2026-01-01");
  const [duration, setDuration] = useState<BillingDuration>(raw.defaultDuration ?? "milestone");
  const [lines, setLines] = useState<BillingScheduleLine[]>(() => normalizeLines(raw.defaultLines));

  const emit = (next: BillingScheduleValue) => raw.onChange?.(next);
  const updatePhase = (next: string) => {
    setPhase(next);
    emit({ phase: next, start, duration, lines });
  };
  const updateStart = (next: string) => {
    setStart(next);
    emit({ phase, start: next, duration, lines });
  };
  const updateDuration = (next: BillingDuration) => {
    setDuration(next);
    emit({ phase, start, duration: next, lines });
  };
  const updateLines = (updater: (prev: BillingScheduleLine[]) => BillingScheduleLine[]) => {
    setLines((prev) => {
      const next = updater(prev);
      emit({ phase, start, duration, lines: next });
      return next;
    });
  };
  const mutations = createLineMutations(updateLines);

  return { phase, start, duration, lines, updatePhase, updateStart, updateDuration, ...mutations };
}
function stripBillingProps(raw: BillingScheduleProps) {
  const {
    title: _t,
    phase: _p,
    currency: _c,
    catalog: _ct,
    defaultLines: _dl,
    defaultStart: _ds,
    defaultDuration: _dd,
    onChange: _oc,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function renderScheduleLine(
  line: BillingScheduleLine,
  currency: string,
  reduced: boolean,
  ctrl: ReturnType<typeof useScheduleController>,
) {
  if (line.kind === "product") {
    return (
      <ProductLineRow
        currency={currency}
        key={line.id}
        line={line}
        onRemove={() => ctrl.removeLine(line.id)}
        onUpdate={(patch) => ctrl.updateProduct(line.id, patch)}
        reduced={reduced}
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
        reduced={reduced}
      />
    );
  }
  return (
    <MinimumLineRow
      currency={currency}
      key={line.id}
      line={line}
      onRemove={() => ctrl.removeLine(line.id)}
      onUpdate={(amt) => ctrl.updateMinimum(line.id, amt)}
      reduced={reduced}
    />
  );
}

function ScheduleLinesTable({
  currency,
  reduced,
  ctrl,
}: {
  currency: string;
  reduced: boolean;
  ctrl: ReturnType<typeof useScheduleController>;
}) {
  return (
    <div className="border-t border-border/70">
      <table aria-label="计费明细" className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/70 text-[10.5px] font-medium tracking-wider text-muted-foreground uppercase">
            <th className="py-2 pr-2 pl-4 font-medium">项目</th>
            <th className="hidden py-2 px-2 font-medium @min-[28rem]/bs:table-cell">重复周期</th>
            <th className="py-2 pr-1 pl-2 text-right font-medium">价格</th>
            <th className="w-8 py-2 pr-2.5 pl-0">
              <span className="sr-only">操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {ctrl.lines.map((line) => renderScheduleLine(line, currency, reduced, ctrl))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

function ScheduleHeaderBlock({
  classic,
  title,
  ctrl,
  reduced,
}: {
  classic: boolean;
  title: string;
  ctrl: ReturnType<typeof useScheduleController>;
  reduced: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-4 pt-4 pb-1">
      {!classic ? (
        <div className="text-[15px] leading-6 font-semibold tracking-tight text-card-foreground">
          {title}
        </div>
      ) : null}
      <PhaseSummaryLine
        duration={ctrl.duration}
        onPhaseChange={ctrl.updatePhase}
        phase={ctrl.phase}
        reduced={reduced}
        start={ctrl.start}
      />
    </div>
  );
}

export function BillingSchedule(raw: BillingScheduleProps) {
  const reduced = Boolean(useReducedMotion());
  const surface = raw.surface ?? "clean";
  const classic = surface === "classic";
  const title = raw.title ?? "创建计费排期";
  const currency = raw.currency ?? "$";
  const catalog = raw.catalog?.length ? raw.catalog : DEFAULT_CATALOG;
  const ctrl = useScheduleController(raw);
  const totals = computeBillingTotals(ctrl.lines, ctrl.duration);

  return (
    <div
      {...stripBillingProps(raw)}
      className={cn(bsRoot, raw.className)}
      data-slot="billing-schedule"
      data-surface={surface}
    >
      <div className={bsFrame}>
        {classic ? (
          <div className="px-2.5 pt-1 pb-2 text-sm font-semibold text-card-foreground">{title}</div>
        ) : null}
        <div className={bsInner}>
          <ScheduleHeaderBlock classic={classic} ctrl={ctrl} reduced={reduced} title={title} />
          <ScheduleControlsGrid
            duration={ctrl.duration}
            onDurationChange={ctrl.updateDuration}
            onStartChange={ctrl.updateStart}
            start={ctrl.start}
          />
          <ScheduleLinesTable ctrl={ctrl} currency={currency} reduced={reduced} />
          <ScheduleActionBar
            catalog={catalog}
            currency={currency}
            hasDiscount={ctrl.lines.some((l) => l.kind === "discount")}
            hasMinimum={ctrl.lines.some((l) => l.kind === "minimum")}
            onAddDiscount={ctrl.addDiscount}
            onAddMinimum={ctrl.addMinimum}
            onAddProduct={ctrl.addProduct}
          />
          {!classic ? <TotalsFooter classic={false} currency={currency} totals={totals} /> : null}
        </div>
        {classic ? <TotalsFooter classic currency={currency} totals={totals} /> : null}
      </div>
    </div>
  );
}
