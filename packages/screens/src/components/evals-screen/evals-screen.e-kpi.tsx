"use client";

import { FlaskConical, GitBranch, RotateCw, TrendingDown, TrendingUp } from "lucide-react";
import { useId, type ReactNode } from "react";
import {
  computeEvalCaseMetrics,
  formatEvalDelta,
  formatEvalPassRate,
  resolveEvalDeltaDirection,
} from "./evals-screen.a-model.js";
import type { EvalsScreenLabels, EvalTestCaseItem, EvalVersionItem } from "./evals-screen.types.js";
import {
  evalsDeltaBadgeVariants,
  evalsHeaderClass,
  evalsPrimaryBtnClass,
  evalsSelectClass,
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
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <FlaskConical className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      {props.suiteName && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground">
          <GitBranch className="size-3 text-info" aria-hidden="true" />
          {props.suiteName}
        </span>
      )}
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[960px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2">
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
  </header>
);

const EvalsKpiCard = ({
  label,
  value,
  meta,
  badge,
}: {
  label: string;
  value: string;
  meta?: string;
  badge?: ReactNode;
}) => (
  <article
    data-slot="evals-kpi-card"
    className="box-border flex min-w-0 flex-col gap-2 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-[11.5px] font-medium text-muted-foreground">{label}</span>
      {badge}
    </div>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </span>
      {meta && (
        <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {meta}
        </span>
      )}
    </div>
  </article>
);

const resolvePerfSummary = (
  cases: readonly EvalTestCaseItem[],
  diffCount: number,
  updatedAt?: string,
) => {
  const metrics = computeEvalCaseMetrics(cases);
  if (metrics.avgScore !== null) {
    return {
      label: "平均评分",
      value: metrics.avgScore.toFixed(2),
      meta: metrics.avgLatencyMs !== null ? `${metrics.avgLatencyMs}ms` : updatedAt,
    };
  }
  if (metrics.avgLatencyMs !== null) {
    return { label: "平均延迟", value: `${metrics.avgLatencyMs}ms`, meta: updatedAt };
  }
  return { label: "变更块", value: String(diffCount), meta: updatedAt };
};

const EvalsFailedBadge = ({ count }: { count: number }) => (
  <span
    className={
      count > 0
        ? "inline-flex rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-destructive tabular-nums"
        : "inline-flex rounded-[5px] bg-success/12 px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none text-success tabular-nums"
    }
  >
    {count > 0 ? "需回归" : "全部通过"}
  </span>
);

const EvalsPassDeltaBadge = ({ deltaPercent }: { deltaPercent: number }) => {
  const direction = resolveEvalDeltaDirection(deltaPercent);
  return (
    <span className={evalsDeltaBadgeVariants({ direction })}>
      {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
      {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
      {formatEvalDelta(deltaPercent)}
    </span>
  );
};

export interface EvalsKpiGridProps {
  activeVersion: EvalVersionItem | null;
  cases: readonly EvalTestCaseItem[];
  diffCount: number;
  labels: EvalsScreenLabels;
  formatValue?: (val: number) => string;
}

export const EvalsKpiGrid = (props: EvalsKpiGridProps) => {
  const version = props.activeVersion;
  if (!version) return null;
  const totalCount = version.passedCount + version.failedCount + version.pendingCount;
  const perf = resolvePerfSummary(props.cases, props.diffCount, version.updatedAt);

  return (
    <section
      data-slot="evals-kpi-grid"
      className="grid grid-cols-1 gap-3 @[560px]:grid-cols-2 @[960px]:grid-cols-4"
    >
      <EvalsKpiCard
        label="当前通过率"
        value={formatEvalPassRate(version.passRate, props.formatValue)}
        meta={version.label}
        badge={<EvalsPassDeltaBadge deltaPercent={version.deltaPercent} />}
      />
      <EvalsKpiCard
        label="通过用例"
        value={`${version.passedCount}/${totalCount}`}
        meta={`${props.labels.filterPendingTab} ${version.pendingCount}`}
      />
      <EvalsKpiCard
        label="失败用例"
        value={String(version.failedCount)}
        badge={<EvalsFailedBadge count={version.failedCount} />}
      />
      <EvalsKpiCard label={perf.label} value={perf.value} meta={perf.meta} />
    </section>
  );
};
