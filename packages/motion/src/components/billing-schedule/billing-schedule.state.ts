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

export function useScheduleController(raw: BillingScheduleProps) {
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
