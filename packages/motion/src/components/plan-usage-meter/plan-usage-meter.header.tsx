"use client";

import { cn } from "@matt-ui/utils";
import { RotateCw } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { MeterView } from "./plan-usage-meter.model.js";
import type { PlanUsagePeriod } from "./plan-usage-meter.types.js";
import { pumIconBtn, pumSwitchBtn, pumSwitchWrap } from "./plan-usage-meter.variants.js";

const PeriodSwitchGroup = ({
  periods,
  activePeriod,
  layoutId,
  view,
  onSelectPeriod,
}: {
  periods: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  view: MeterView;
  onSelectPeriod: (id: string) => void;
}) => (
  <fieldset aria-label={view.labels.periodGroup} className={pumSwitchWrap}>
    {periods.map((p) => {
      const active = p.id === activePeriod;
      return (
        <button
          key={p.id}
          type="button"
          aria-pressed={active}
          data-active={active}
          onClick={() => onSelectPeriod(p.id)}
          className={pumSwitchBtn}
        >
          {active && (
            <motion.span
              layoutId={view.reducedMotion ? undefined : layoutId}
              transition={
                view.reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 520, damping: 36 }
              }
              className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/pum:rounded-full"
            />
          )}
          <span className="relative z-10">{p.label}</span>
        </button>
      );
    })}
  </fieldset>
);

export interface MeterHeaderProps {
  titleId: string;
  title: ReactNode;
  plan?: ReactNode;
  resetInfo: { short: string; full: string } | null;
  periods?: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  refreshing: boolean;
  view: MeterView;
  onSelectPeriod: (id: string) => void;
  onRefresh?: () => void;
}

const HeaderTitle = ({
  titleId,
  title,
  plan,
  resetInfo,
}: Pick<MeterHeaderProps, "titleId" | "title" | "plan" | "resetInfo">) => {
  const meta = [plan, resetInfo?.short].filter(Boolean);
  return (
    <div className="min-w-0">
      <p id={titleId} className="m-0 truncate text-sm font-semibold text-foreground">
        {title}
      </p>
      {meta.length > 0 && (
        <p title={resetInfo?.full} className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
          {meta.map((item, index) => (
            <span key={index}>
              {index > 0 && " · "}
              {item}
            </span>
          ))}
        </p>
      )}
    </div>
  );
};

const RefreshButton = ({
  refreshing,
  label,
  onRefresh,
}: {
  refreshing: boolean;
  label: string;
  onRefresh: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={refreshing}
    onClick={onRefresh}
    className={pumIconBtn}
  >
    <RotateCw
      aria-hidden="true"
      className={cn("size-3.5", refreshing && "motion-safe:animate-spin")}
    />
  </button>
);

export const UsageMeterHeader = (p: MeterHeaderProps) => (
  <div data-slot="usage-meter-header" className="flex flex-wrap items-start justify-between gap-2">
    <HeaderTitle titleId={p.titleId} title={p.title} plan={p.plan} resetInfo={p.resetInfo} />
    <div className="flex items-center gap-1">
      {p.periods && p.periods.length > 0 && (
        <PeriodSwitchGroup
          periods={p.periods}
          activePeriod={p.activePeriod}
          layoutId={p.layoutId}
          view={p.view}
          onSelectPeriod={p.onSelectPeriod}
        />
      )}
      {p.onRefresh && (
        <RefreshButton
          refreshing={p.refreshing}
          label={p.view.labels.refresh}
          onRefresh={p.onRefresh}
        />
      )}
    </div>
  </div>
);
