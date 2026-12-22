"use client";

import { GitBranch, RotateCw, TrendingDown, TrendingUp } from "lucide-react";
import { useId } from "react";
import {
  formatEvalDelta,
  formatEvalPassRate,
  resolveEvalDeltaDirection,
} from "./evals-screen.a-model.js";
import type { EvalsScreenLabels, EvalVersionItem } from "./evals-screen.types.js";
import {
  evalsCardClass,
  evalsDeltaBadgeVariants,
  evalsHeaderClass,
  evalsPrimaryBtnClass,
  evalsSelectClass,
  evalsVersionBarCardVariants,
} from "./evals-screen.variants.js";

const EvalsVersionSelect = ({
  versions,
  activeVersionId,
  label,
  onSelectVersion,
}: {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
  label: string;
  onSelectVersion: (version: EvalVersionItem) => void;
}) => {
  const versionSelectId = useId();
  if (versions.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={versionSelectId} className="text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      <select
        id={versionSelectId}
        value={activeVersionId}
        onChange={(event) => {
          const target = versions.find((item) => item.id === event.target.value);
          if (target) onSelectVersion(target);
        }}
        className={evalsSelectClass}
      >
        {versions.map((ver) => (
          <option key={ver.id} value={ver.id}>
            {ver.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export interface EvalsHeaderProps {
  title?: string;
  subtitle?: string;
  suiteName?: string;
  versions: readonly EvalVersionItem[];
  activeVersion: EvalVersionItem | null;
  labels: EvalsScreenLabels;
  onSelectVersion: (version: EvalVersionItem) => void;
  onRerunAll: () => void;
}

export const EvalsHeader = (props: EvalsHeaderProps) => (
  <header data-slot="evals-header" className={evalsHeaderClass}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.suiteName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <GitBranch className="size-3 text-info" aria-hidden="true" />
              {props.suiteName}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <EvalsVersionSelect
          versions={props.versions}
          activeVersionId={props.activeVersion?.id ?? ""}
          label={props.labels.versionFilterLabel}
          onSelectVersion={props.onSelectVersion}
        />
        <button
          type="button"
          data-slot="evals-rerun-all-btn"
          disabled={!props.activeVersion}
          onClick={props.onRerunAll}
          className={evalsPrimaryBtnClass}
        >
          <RotateCw className="size-3.5" aria-hidden="true" />
          {props.labels.rerunAllAction}
        </button>
      </div>
    </div>
  </header>
);

interface EvalsVersionBarCardProps {
  version: EvalVersionItem;
  selected: boolean;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (version: EvalVersionItem) => void;
}

const EvalsVersionBarCard = (props: EvalsVersionBarCardProps) => {
  const rateText = formatEvalPassRate(props.version.passRate, props.formatValue);
  const direction = resolveEvalDeltaDirection(props.version.deltaPercent);
  const barHeightPct = Math.max(12, Math.min(100, Math.round(props.version.passRate)));

  return (
    <button
      type="button"
      aria-pressed={props.selected}
      aria-label={props.labels.versionBarAriaLabel(props.version.label, rateText)}
      data-slot="evals-version-bar"
      onClick={() => props.onSelect(props.version)}
      className={evalsVersionBarCardVariants({ selected: props.selected })}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-foreground">
          {props.version.label}
        </span>
        <span className={evalsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatEvalDelta(props.version.deltaPercent)}
        </span>
      </div>
      <div aria-hidden="true" className="flex h-20 items-end rounded-lg bg-muted p-1.5">
        <div
          style={{ height: `${barHeightPct}%` }}
          className={
            props.selected
              ? "w-full rounded-md bg-primary transition-[height] duration-(--ui-duration-fast)"
              : "w-full rounded-md bg-primary/45 transition-[height] duration-(--ui-duration-fast)"
          }
        />
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-base font-semibold text-foreground tabular-nums">
          {rateText}
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {props.labels.passSummaryText(
            props.version.passedCount,
            props.version.failedCount,
            props.version.pendingCount,
          )}
        </span>
      </div>
    </button>
  );
};

export interface EvalsVersionChartProps {
  versions: readonly EvalVersionItem[];
  activeVersionId: string;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectVersion: (version: EvalVersionItem) => void;
}

export const EvalsVersionChart = (props: EvalsVersionChartProps) => (
  <section data-slot="evals-versions-section" className={evalsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.versionsHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.versionsSubtitle}</p>
    </div>
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2 @[820px]:grid-cols-4">
      {props.versions.map((version) => (
        <EvalsVersionBarCard
          key={version.id}
          version={version}
          selected={version.id === props.activeVersionId}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelect={props.onSelectVersion}
        />
      ))}
    </div>
  </section>
);
