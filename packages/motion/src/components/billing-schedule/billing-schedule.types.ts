import type { ComponentProps } from "react";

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
