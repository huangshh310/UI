"use client";

import { Laptop } from "lucide-react";
import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import type { FitView } from "./model-fit.parts.js";
import type { FitMachine, FitQuant } from "./model-fit.types.js";
import { mfitIconBox, mfitSwitchBtn, mfitSwitchWrap } from "./model-fit.variants.js";

function nextQuantIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight") return (index + 1) % total;
  if (key === "ArrowLeft") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

const QuantOptionButton = ({
  item,
  active,
  layoutId,
  reducedMotion,
  onSelect,
  onKeyDown,
}: {
  item: FitQuant;
  active: boolean;
  layoutId: string;
  reducedMotion: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}) => {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 36 };
  return (
    <button
      type="button"
      aria-pressed={active}
      data-active={active}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={mfitSwitchBtn}
    >
      {active && (
        <motion.span
          layoutId={reducedMotion ? undefined : layoutId}
          transition={spring}
          className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/mfit:rounded-full"
        />
      )}
      <span className="relative z-10">{item.label}</span>
    </button>
  );
};

const QuantSwitcher = ({
  quants,
  activeId,
  onSelect,
  layoutId,
  view,
}: {
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  view: FitView;
}) => {
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextQuantIndex(event.key, index, quants.length);
    if (next < 0) return;
    event.preventDefault();
    const target = quants[next];
    if (target) onSelect(target.id);
  };

  return (
    <fieldset
      aria-label={view.labels.quantGroup}
      data-slot="model-fit-quants"
      className={`m-0 border-0 ${mfitSwitchWrap}`}
    >
      {quants.map((item, index) => (
        <QuantOptionButton
          key={item.id}
          item={item}
          active={item.id === activeId}
          layoutId={layoutId}
          reducedMotion={view.reducedMotion}
          onSelect={() => onSelect(item.id)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        />
      ))}
    </fieldset>
  );
};

export const FitMachineHeader = ({
  machine,
  quants,
  activeId,
  onSelect,
  layoutId,
  view,
}: {
  machine?: FitMachine | undefined;
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  view: FitView;
}) => (
  <div data-slot="model-fit-header" className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={mfitIconBox} aria-hidden="true">
        {machine?.icon ?? <Laptop className="size-4" />}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground group-data-[surface=clean]/mfit:font-medium">
          {machine?.name ?? view.labels.title}
        </p>
        {machine && (
          <p className="truncate text-xs text-muted-foreground">
            {machine.detail ?? view.labels.machineMemory(view.formatCapacity(machine.total))}
          </p>
        )}
      </div>
    </div>
    <QuantSwitcher
      quants={quants}
      activeId={activeId}
      onSelect={onSelect}
      layoutId={layoutId}
      view={view}
    />
  </div>
);
