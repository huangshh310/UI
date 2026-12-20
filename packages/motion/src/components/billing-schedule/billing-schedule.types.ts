import type { ComponentProps, ReactNode } from "react";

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
