"use client";

import { useState } from "react";
import { normalizeLines } from "./billing-schedule.model.js";
import type {
  BillingCatalogItem,
  BillingDuration,
  BillingProductLine,
  BillingScheduleLine,
  BillingScheduleProps,
  BillingScheduleValue,
} from "./billing-schedule.types.js";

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

export function useScheduleController(raw: BillingScheduleProps) {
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
