// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Check,
  CheckCircle2,
  EyeOff,
  FileCheck2,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const guardrailFunnelVariants =
  "@container relative box-border mx-auto flex w-full max-w-[540px] min-w-0 flex-col rounded-2xl bg-card p-5 font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border @max-[430px]:p-3.5";

export const guardrailToneClasses: Record<
  GuardrailTone,
  {
    icon: string;
    wing: string;
    band: string;
    changed: string;
    chip: string;
    bar: string;
  }
> = {
  neutral: {
    icon: "text-trail-strong",
    wing: "bg-trail/16 ring-trail/28",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-trail/45 ring-trail/55",
    chip: "bg-trail/14 text-trail-strong ring-trail/22",
    bar: "bg-trail",
  },
  success: {
    icon: "text-success",
    wing: "bg-kept/20 ring-kept/35",
    band: "bg-gradient-to-b from-kept/26 to-kept/12 ring-kept/34 dark:from-kept/34 dark:to-kept/18 dark:ring-kept/45",
    changed: "bg-kept/45 ring-kept/55",
    chip: "bg-kept/16 text-success ring-kept/28",
    bar: "bg-kept",
  },
  rose: {
    icon: "text-commit-release",
    wing: "bg-context-user/22 ring-context-user/35 dark:bg-context-user/28 dark:ring-context-user/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-context-user/40 ring-context-user/55",
    chip: "bg-context-user/14 text-commit-release ring-context-user/24",
    bar: "bg-context-user",
  },
  violet: {
    icon: "text-info",
    wing: "bg-context-file/22 ring-context-file/35 dark:bg-context-file/28 dark:ring-context-file/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed:
      "bg-context-file/40 ring-context-file/55 dark:bg-context-file/52 dark:ring-context-file/65",
    chip: "bg-info/14 text-info ring-info/24",
    bar: "bg-context-file",
  },
  orange: {
    icon: "text-commit-fix",
    wing: "bg-conflict/24 ring-conflict/38 dark:bg-conflict/30 dark:ring-conflict/48",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-conflict/42 ring-conflict/55",
    chip: "bg-conflict/16 text-commit-fix ring-conflict/26",
    bar: "bg-conflict",
  },
  amber: {
    icon: "text-warning",
    wing: "bg-context-tools/24 ring-context-tools/38 dark:bg-context-tools/30 dark:ring-context-tools/48",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-context-tools/42 ring-context-tools/55",
    chip: "bg-context-tools/18 text-warning ring-context-tools/28",
    bar: "bg-context-tools",
  },
  danger: {
    icon: "text-destructive",
    wing: "bg-destructive/20 ring-destructive/35 dark:bg-destructive/28 dark:ring-destructive/45",
    band: "bg-gradient-to-b from-trail/24 to-trail/12 ring-trail/30 dark:from-trail/32 dark:to-trail/18 dark:ring-trail/42",
    changed: "bg-destructive/42 ring-destructive/55",
    chip: "bg-destructive/14 text-destructive ring-destructive/25",
    bar: "bg-destructive",
  },
};

export const guardrailSurfaceClasses: Record<
  GuardrailSurface,
  {
    rangeTrack: string;
    rangeActive: string;
    rangeIdle: string;
    detailCard: string;
    actionBtn: string;
  }
> = {
  clean: {
    rangeTrack: "inline-flex items-center gap-0.5 rounded-lg p-0.5",
    rangeActive: "bg-muted text-foreground font-semibold",
    rangeIdle: "bg-transparent text-muted-foreground hover:text-foreground",
    detailCard: "rounded-xl bg-card ring-1 ring-border shadow-2xs",
    actionBtn:
      "m-0 inline-flex h-7 max-w-[40%] shrink-0 cursor-pointer appearance-none items-center justify-center truncate rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  },
  classic: {
    rangeTrack: "inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5 ring-1 ring-border/70",
    rangeActive: "bg-card text-foreground font-semibold shadow-2xs ring-1 ring-border/80",
    rangeIdle: "bg-transparent text-muted-foreground hover:text-foreground",
    detailCard: "rounded-xl bg-muted/75 ring-1 ring-border/70",
    actionBtn:
      "m-0 inline-flex h-7 max-w-[40%] shrink-0 cursor-pointer appearance-none items-center justify-center truncate rounded-full border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/88 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98] motion-reduce:transition-none dark:bg-foreground dark:text-background dark:hover:bg-foreground/90",
  },
};

export const guardrailFunnelMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-funnel-expand {
    from { opacity: 0.35; transform: scaleX(0.24); }
    to { opacity: 1; transform: scaleX(1); }
  }
  @keyframes matt-funnel-sheen {
    0%, 72% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }
    82% { opacity: 0.55; }
    100% { transform: translateX(240%) skewX(-18deg); opacity: 0; }
  }
  @keyframes matt-funnel-live-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.84); }
  }
  @keyframes matt-funnel-pixel {
    0%, 100% { opacity: 0.9; }
    50% { opacity: 0.32; }
  }
  [data-slot="guardrail-band"] {
    transform-origin: center;
    animation: matt-funnel-expand var(--ui-duration-slow) var(--ui-ease-out) both;
  }
  [data-slot="guardrail-sheen"] {
    animation: matt-funnel-sheen 6.4s linear infinite;
  }
  [data-slot="guardrail-live-dot"] {
    animation: matt-funnel-live-dot 2.2s ease-in-out infinite;
  }
  [data-slot="guardrail-agent-pixel"][data-live="true"] {
    animation: matt-funnel-pixel 2.4s ease-in-out infinite;
  }
}`;
export type GuardrailTone =
  "neutral" | "success" | "rose" | "violet" | "orange" | "amber" | "danger";

export type GuardrailSurface = "clean" | "classic";

export interface GuardrailExample {
  id: string;
  text: string;
  match?: string;
  replace?: string;
  rule?: string;
  at?: string;
  code?: boolean;
  icon?: ReactNode;
  action?: string;
  resolved?: boolean;
  resolvedLabel?: string;
}

export interface GuardrailPart {
  id: string;
  label: string;
  value: number;
  note?: string;
}

export interface GuardrailStage {
  id: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
  tone?: GuardrailTone;
  passed: number;
  blocked?: number;
  changed?: number;
  blockedLabel?: string;
  changedLabel?: string;
  caption?: string;
  examples?: readonly GuardrailExample[];
  parts?: readonly GuardrailPart[];
}

export interface GuardrailRangeOption {
  id: string;
  label: string;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface GuardrailFunnelData {
  stages: readonly GuardrailStage[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface GuardrailFunnelLabels extends DataStateLabels {
  title: string;
  live: string;
  rangeGroup: string;
  blocked: string;
  changed: string;
  resolved: string;
  announceRange: (label: string) => string;
  announceStage: (label: string) => string;
  announceAction: (label: string) => string;
}

export interface GuardrailFunnelBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  live?: boolean;
  surface?: GuardrailSurface;
  ranges?: readonly GuardrailRangeOption[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (rangeId: string) => void;
  stage?: string;
  defaultStage?: string;
  onStageChange?: (stageId: string) => void;
  onAction?: (stageId: string, exampleId: string) => void;
  detailSlots?: number;
  formatValue?: (value: number) => string;
  labels?: Partial<GuardrailFunnelLabels>;
}

export type GuardrailFunnelProps<TSource = GuardrailFunnelData> = GuardrailFunnelBaseProps &
  DataSourceProps<GuardrailFunnelData, TSource>;
function GuardrailExampleContent({
  example,
  tone,
}: {
  example: GuardrailExample;
  tone: GuardrailTone;
}) {
  const palette = guardrailToneClasses[tone];
  const segments = splitExampleSegments(example);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p
        className={cn(
          "m-0 truncate text-[12.5px] leading-5 text-foreground",
          example.code && "font-mono text-[12px]",
        )}
      >
        {segments.map((seg, idx) =>
          seg.highlighted ? (
            <mark
              key={idx}
              data-slot="guardrail-highlight"
              className={cn(
                "mx-0.5 inline-block rounded px-1.5 py-px font-medium ring-1 ring-inset",
                palette.chip,
              )}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          ),
        )}
      </p>
      {(example.rule || example.at) && (
        <div className="flex min-w-0 items-center gap-2 text-[11.5px] leading-4 text-muted-foreground">
          {example.rule && <span className="truncate">{example.rule}</span>}
          {example.at && (
            <span className="shrink-0 tabular-nums @max-[430px]:hidden">{example.at}</span>
          )}
        </div>
      )}
    </div>
  );
}

function GuardrailExampleAction({
  action,
  resolved,
  doneLabel,
  surface,
  canTrigger,
  onTrigger,
}: {
  action?: string;
  resolved: boolean;
  doneLabel: string;
  surface: GuardrailSurface;
  canTrigger: boolean;
  onTrigger: () => void;
}) {
  if (resolved) {
    return (
      <span
        data-slot="guardrail-resolved"
        className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-success"
      >
        <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
        <span>{doneLabel}</span>
      </span>
    );
  }
  if (!action || !canTrigger) return null;
  return (
    <button
      type="button"
      onClick={onTrigger}
      className={guardrailSurfaceClasses[surface].actionBtn}
    >
      {action}
    </button>
  );
}

function GuardrailExampleRow({
  stageId,
  example,
  tone,
  surface,
  defaultResolvedLabel,
  canTrigger,
  onTriggerAction,
}: {
  stageId: string;
  example: GuardrailExample;
  tone: GuardrailTone;
  surface: GuardrailSurface;
  defaultResolvedLabel: string;
  canTrigger: boolean;
  onTriggerAction: (stageId: string, exampleId: string, label: string) => void;
}) {
  const doneLabel = example.resolvedLabel ?? defaultResolvedLabel;

  return (
    <div
      data-slot="guardrail-detail-slot"
      className={cn(
        "flex min-h-[58px] min-w-0 items-center justify-between gap-2.5 overflow-hidden px-3 py-2",
        guardrailSurfaceClasses[surface].detailCard,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {example.icon && (
          <span
            aria-hidden="true"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground ring-1 ring-border/80"
          >
            {example.icon}
          </span>
        )}
        <GuardrailExampleContent example={example} tone={tone} />
      </div>
      <GuardrailExampleAction
        action={example.action}
        resolved={Boolean(example.resolved)}
        doneLabel={doneLabel}
        surface={surface}
        canTrigger={canTrigger}
        onTrigger={() => onTriggerAction(stageId, example.id, doneLabel)}
      />
    </div>
  );
}

interface GuardrailPartRowProps {
  part: GuardrailPart;
  stagePassed: number;
  tone: GuardrailTone;
  surface: GuardrailSurface;
  formatValue: (value: number) => string;
}

function GuardrailPartRow(p: GuardrailPartRowProps) {
  const { part, stagePassed, tone, surface, formatValue } = p;
  const ratio = stagePassed > 0 ? Math.max(0, Math.min(1, part.value / stagePassed)) : 0;

  return (
    <div
      data-slot="guardrail-detail-slot"
      className={cn(
        "flex min-h-[58px] flex-col justify-center gap-2 px-3 py-2",
        guardrailSurfaceClasses[surface].detailCard,
      )}
    >
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{part.label}</span>
          {part.note && (
            <span className="truncate text-[11.5px] text-muted-foreground @max-[430px]:hidden">
              {part.note}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
          <span className="text-[12.5px] font-semibold text-foreground">
            {formatValue(part.value)}
          </span>
          <span className="w-10 text-right text-[11.5px] text-muted-foreground">
            {formatGuardrailPercent(ratio)}
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
            guardrailToneClasses[tone].bar,
          )}
          style={{ width: `${(ratio * 100).toFixed(2)}%` }}
        />
      </div>
    </div>
  );
}

interface GuardrailDetailPanelProps {
  active: GuardrailStageGeometry | undefined;
  surface: GuardrailSurface;
  detailSlots: number;
  defaultResolvedLabel: string;
  formatValue: (value: number) => string;
  canTriggerAction: boolean;
  onTriggerAction: (stageId: string, exampleId: string, label: string) => void;
}

function GuardrailEmptySlots({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`empty-${idx}`}
          data-slot="guardrail-detail-slot"
          aria-hidden="true"
          className="min-h-[58px] rounded-xl border border-dashed border-border/55 bg-muted/20"
        />
      ))}
    </>
  );
}

function GuardrailDetailPanel(props: GuardrailDetailPanelProps) {
  const { active, surface, detailSlots, defaultResolvedLabel, formatValue } = props;
  if (!active) return null;

  const { stage, tone, passed } = active;
  const examples = stage.examples?.slice(0, detailSlots) ?? [];
  const parts = examples.length === 0 ? (stage.parts?.slice(0, detailSlots) ?? []) : [];
  const emptyCount = Math.max(0, detailSlots - Math.max(examples.length, parts.length));

  return (
    <div
      data-slot="guardrail-detail"
      className="mt-3 flex min-w-0 flex-col gap-2 border-t border-border/80 pt-3.5"
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <h3 className="m-0 truncate text-[13.5px] leading-5 font-semibold text-foreground">
          {stage.label}
        </h3>
        {stage.hint && (
          <span className="truncate text-[12px] leading-4 text-muted-foreground @max-[430px]:hidden">
            {stage.hint}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {examples.map((example) => (
          <GuardrailExampleRow
            key={example.id}
            stageId={stage.id}
            example={example}
            tone={tone}
            surface={surface}
            defaultResolvedLabel={defaultResolvedLabel}
            canTrigger={props.canTriggerAction}
            onTriggerAction={props.onTriggerAction}
          />
        ))}
        {parts.map((part) => (
          <GuardrailPartRow
            key={part.id}
            part={part}
            stagePassed={passed}
            tone={tone}
            surface={surface}
            formatValue={formatValue}
          />
        ))}
        <GuardrailEmptySlots count={emptyCount} />
      </div>
    </div>
  );
}
const AGENT_PIXELS = [
  { x: 1, y: 1, delay: "0s" },
  { x: 5, y: 1, delay: "0.4s" },
  { x: 9, y: 1, delay: "0.9s" },
  { x: 1, y: 5, delay: "0.6s" },
  { x: 5, y: 5, delay: "0.2s" },
  { x: 9, y: 5, delay: "1.1s" },
  { x: 3, y: 9, delay: "0.8s" },
  { x: 7, y: 9, delay: "0.3s" },
];

function GuardrailAgentBadge({ agent, live }: { agent: string; live: boolean }) {
  return (
    <span
      data-slot="guardrail-agent"
      className="inline-flex max-w-[180px] items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-[12px] leading-4 font-medium text-muted-foreground ring-1 ring-border/70"
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 fill-trail-strong">
        {AGENT_PIXELS.map((dot, index) => (
          <rect
            key={index}
            x={dot.x}
            y={dot.y}
            width={2.2}
            height={2.2}
            rx={0.5}
            data-slot="guardrail-agent-pixel"
            data-live={live ? "true" : undefined}
            style={live ? { animationDelay: dot.delay } : undefined}
          />
        ))}
      </svg>
      <span className="truncate">{agent}</span>
    </span>
  );
}

function GuardrailRangeSwitch({
  ranges,
  rangeGroupLabel,
  selectedRangeId,
  surface,
  onSelectRange,
}: {
  ranges: readonly GuardrailRangeOption[];
  rangeGroupLabel: string;
  selectedRangeId?: string;
  surface: GuardrailSurface;
  onSelectRange: (rangeId: string) => void;
}) {
  const surfaceStyle = guardrailSurfaceClasses[surface];
  return (
    <div
      role="radiogroup"
      aria-label={rangeGroupLabel}
      data-slot="guardrail-ranges"
      className={surfaceStyle.rangeTrack}
    >
      {ranges.map((item) => {
        const checked = item.id === selectedRangeId;
        return (
          <button
            key={item.id}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段胶囊时间切换器，原生 radio 输入框无法直接呈现无圆点分段按钮
            role="radio"
            aria-checked={checked}
            onClick={() => onSelectRange(item.id)}
            className={cn(
              "m-0 inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2 font-sans text-[12px] leading-4 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              checked ? surfaceStyle.rangeActive : surfaceStyle.rangeIdle,
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

interface GuardrailHeaderProps {
  headingId: string;
  title: ReactNode;
  agent?: string;
  live: boolean;
  liveLabel: string;
  rangeGroupLabel: string;
  surface: GuardrailSurface;
  ranges?: readonly GuardrailRangeOption[];
  selectedRangeId?: string;
  onSelectRange: (rangeId: string) => void;
}

function GuardrailLiveBadge({ liveLabel }: { liveLabel: string }) {
  return (
    <span
      data-slot="guardrail-live"
      className="inline-flex items-center gap-1.5 text-[12px] leading-4 font-medium text-muted-foreground"
    >
      <span
        data-slot="guardrail-live-dot"
        aria-hidden="true"
        className="size-1.5 rounded-full bg-kept"
      />
      <span className="@max-[430px]:sr-only">{liveLabel}</span>
    </span>
  );
}

function GuardrailHeader(props: GuardrailHeaderProps) {
  const {
    headingId,
    title,
    agent,
    live,
    liveLabel,
    rangeGroupLabel,
    surface,
    ranges,
    selectedRangeId,
  } = props;

  return (
    <header
      data-slot="guardrail-header"
      className="mb-3 flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2
          id={headingId}
          className="m-0 truncate text-[15px] leading-5 font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        {agent && <GuardrailAgentBadge agent={agent} live={live} />}
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {live && <GuardrailLiveBadge liveLabel={liveLabel} />}
        {ranges && ranges.length > 0 && (
          <GuardrailRangeSwitch
            ranges={ranges}
            rangeGroupLabel={rangeGroupLabel}
            selectedRangeId={selectedRangeId}
            surface={surface}
            onSelectRange={props.onSelectRange}
          />
        )}
      </div>
    </header>
  );
}
interface GuardrailStageGeometry {
  stage: GuardrailStage;
  tone: GuardrailTone;
  entry: number;
  passed: number;
  blocked: number;
  changed: number;
  passRate: number;
  entryWidth: number;
  passWidth: number;
  nextEntryWidth: number | null;
  changedWidth: number;
  subtitle: string;
}

interface GuardrailTextSegment {
  text: string;
  highlighted: boolean;
}

const DEFAULT_GUARDRAIL_FUNNEL_LABELS: GuardrailFunnelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "安全护栏",
  live: "实时",
  rangeGroup: "统计时间范围",
  blocked: "拦截",
  changed: "已改写",
  resolved: "已由你放行",
  announceRange: (label) => `时间范围已切换为 ${label}`,
  announceStage: (label) => `已选中阶段：${label}`,
  announceAction: (label) => `已处理：${label}`,
};

const defaultNumberFormatter = new Intl.NumberFormat();

function formatGuardrailCount(value: number): string {
  return defaultNumberFormatter.format(Math.max(0, Math.round(value)));
}

function formatGuardrailPercent(ratio: number): string {
  const clamped = Math.max(0, Math.min(1, ratio));
  const pct = clamped * 100;
  if (pct >= 99.95) return "100%";
  if (pct <= 0.04) return "0%";
  return `${pct.toFixed(1)}%`;
}

/**
 * 将通过比例映射为居中漏斗的视觉宽度百分比。
 * 采用温和非线性压缩，使 5%~20% 的阶段损耗在视觉上有清晰的阶梯层次，
 * 同时保持单调性与上下层严丝合缝的几何衔接。
 */
function mapFunnelVisualWidth(value: number, rootTotal: number): number {
  if (rootTotal <= 0) return 100;
  const ratio = Math.max(0, Math.min(1, value / rootTotal));
  const loss = 1 - ratio;
  const shrink = Math.min(72, Math.pow(loss, 0.78) * 145);
  return Number((100 - shrink).toFixed(2));
}

function resolveStageTone(stage: GuardrailStage, index: number, total: number): GuardrailTone {
  if (stage.tone) return stage.tone;
  if (index === 0) return "neutral";
  if (index === total - 1) return "success";
  if ((stage.changed ?? 0) > 0 && (stage.blocked ?? 0) === 0) return "violet";
  return "orange";
}

function buildStageSubtitle(
  stage: GuardrailStage,
  formatValue: (value: number) => string,
  labels: Pick<GuardrailFunnelLabels, "blocked" | "changed">,
): string {
  const blocked = stage.blocked ?? 0;
  const changed = stage.changed ?? 0;
  if (blocked > 0) {
    return `${formatValue(blocked)} ${stage.blockedLabel ?? labels.blocked}`;
  }
  if (changed > 0) {
    return `${formatValue(changed)} ${stage.changedLabel ?? labels.changed}`;
  }
  return stage.caption ?? "";
}

function computeFunnelGeometry(
  stages: readonly GuardrailStage[],
  formatValue: (value: number) => string = formatGuardrailCount,
  labels: Pick<GuardrailFunnelLabels, "blocked" | "changed"> = DEFAULT_GUARDRAIL_FUNNEL_LABELS,
): GuardrailStageGeometry[] {
  if (stages.length === 0) return [];
  const first = stages[0]!;
  const rootTotal = Math.max(1, first.passed + (first.blocked ?? 0));

  const raw = stages.map((stage, index) => {
    const blocked = Math.max(0, stage.blocked ?? 0);
    const passed = Math.max(0, stage.passed);
    const changed = Math.max(0, stage.changed ?? 0);
    const entry = passed + blocked;
    const entryWidth = mapFunnelVisualWidth(entry, rootTotal);
    const passWidth = mapFunnelVisualWidth(passed, rootTotal);
    const changedRatio = passed > 0 ? Math.min(1, changed / passed) : 0;
    const changedWidth =
      changed > 0 ? Number(Math.max(12, Math.min(68, changedRatio * 100)).toFixed(2)) : 0;

    return {
      stage,
      tone: resolveStageTone(stage, index, stages.length),
      entry,
      passed,
      blocked,
      changed,
      passRate: passed / rootTotal,
      entryWidth,
      passWidth,
      nextEntryWidth: null as number | null,
      changedWidth,
      subtitle: buildStageSubtitle(stage, formatValue, labels),
    };
  });

  for (let i = 0; i < raw.length - 1; i++) {
    raw[i]!.nextEntryWidth = raw[i + 1]!.entryWidth;
  }

  return raw;
}

/**
 * 切分样本正文与高亮片段。
 * 隐私安全约束：若提供 replace，则用脱敏后的 replace 取代 match，原始敏感文本不会进入 DOM。
 */
function splitExampleSegments(example: GuardrailExample): GuardrailTextSegment[] {
  const { text, match, replace } = example;
  if (!match) {
    return [{ text, highlighted: false }];
  }
  const index = text.indexOf(match);
  if (index === -1) {
    if (replace) {
      return [
        { text, highlighted: false },
        { text: ` ${replace}`, highlighted: true },
      ];
    }
    return [{ text, highlighted: false }];
  }

  const segments: GuardrailTextSegment[] = [];
  if (index > 0) {
    segments.push({ text: text.slice(0, index), highlighted: false });
  }
  segments.push({ text: replace ?? match, highlighted: true });
  const tailStart = index + match.length;
  if (tailStart < text.length) {
    segments.push({ text: text.slice(tailStart), highlighted: false });
  }
  return segments;
}

function resolveDefaultStageId(
  stages: readonly GuardrailStage[],
  preferred?: string,
): string | undefined {
  if (preferred && stages.some((item) => item.id === preferred)) {
    return preferred;
  }
  const firstWithExamples = stages.find((item) => (item.examples?.length ?? 0) > 0);
  return firstWithExamples?.id ?? stages[0]?.id;
}
function DefaultStageIcon({ tone }: { tone: GuardrailTone }) {
  switch (tone) {
    case "neutral":
      return <Inbox aria-hidden="true" className="size-4 shrink-0" />;
    case "success":
      return <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />;
    case "rose":
      return <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />;
    case "violet":
      return <EyeOff aria-hidden="true" className="size-4 shrink-0" />;
    case "orange":
      return <Wrench aria-hidden="true" className="size-4 shrink-0" />;
    case "amber":
      return <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />;
    case "danger":
      return <ShieldAlert aria-hidden="true" className="size-4 shrink-0" />;
  }
}

function FunnelConnector({ passWidth, nextWidth }: { passWidth: number; nextWidth: number }) {
  const topInset = (100 - passWidth) / 2;
  const bottomInset = (100 - nextWidth) / 2;
  return (
    <div
      className="pointer-events-none absolute top-[52%] right-0 left-0 h-[calc(100%-6px)] bg-gradient-to-b from-trail/12 to-trail/5 dark:from-trail/16 dark:to-trail/6"
      style={{
        clipPath: `polygon(${topInset}% 0%, ${100 - topInset}% 0%, ${100 - bottomInset}% 100%, ${bottomInset}% 100%)`,
      }}
    />
  );
}

function FunnelPassBar({ item, index }: { item: GuardrailStageGeometry; index: number }) {
  const palette = guardrailToneClasses[item.tone];
  const innerRatio = item.entryWidth > 0 ? (item.passWidth / item.entryWidth) * 100 : 100;

  return (
    <span
      data-slot="guardrail-pass"
      className={cn(
        "relative flex h-full items-center justify-center overflow-hidden rounded-[6px] ring-1 ring-inset transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
        palette.band,
      )}
      style={{ width: `${Math.min(100, Math.max(0, innerRatio))}%` }}
    >
      <span
        data-slot="guardrail-sheen"
        className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/55 to-transparent dark:via-white/18"
        style={{ animationDelay: `${index * 0.32}s` }}
      />
      {item.changed > 0 && (
        <span
          data-slot="guardrail-changed"
          className={cn(
            "relative z-1 h-2.5 rounded-[4px] ring-1 ring-inset transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
            palette.changed,
          )}
          style={{ width: `${item.changedWidth}%` }}
        />
      )}
    </span>
  );
}

function FunnelBandGraphic({ item, index }: { item: GuardrailStageGeometry; index: number }) {
  const palette = guardrailToneClasses[item.tone];
  const hasBlocked = item.blocked > 0 && item.entryWidth > item.passWidth;

  return (
    <div
      aria-hidden="true"
      data-slot="guardrail-graphic"
      className="relative flex h-full w-full items-center justify-center"
    >
      {item.nextEntryWidth !== null && (
        <FunnelConnector passWidth={item.passWidth} nextWidth={item.nextEntryWidth} />
      )}
      <div
        data-slot="guardrail-band"
        className="relative z-1 flex h-[22px] items-center justify-center transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
        style={{ width: `${item.entryWidth}%`, animationDelay: `${index * 45}ms` }}
      >
        {hasBlocked && (
          <span
            data-slot="guardrail-wing"
            className={cn("absolute inset-0 rounded-[6px] ring-1 ring-inset", palette.wing)}
          />
        )}
        <FunnelPassBar item={item} index={index} />
      </div>
    </div>
  );
}

function GuardrailStageMeta({ item }: { item: GuardrailStageGeometry }) {
  const palette = guardrailToneClasses[item.tone];
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className={cn("mt-0.5 shrink-0", palette.icon)}>
        {item.stage.icon ?? <DefaultStageIcon tone={item.tone} />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] leading-4.5 font-medium text-foreground">
          {item.stage.label}
        </span>
        {item.subtitle && (
          <span className="truncate text-[11.5px] leading-4 text-muted-foreground tabular-nums">
            {item.subtitle}
          </span>
        )}
      </span>
    </div>
  );
}

function GuardrailStageRow({
  item,
  index,
  optionId,
  isSelected,
  isPreviewFocused,
  formatValue,
  onSelect,
}: {
  item: GuardrailStageGeometry;
  index: number;
  optionId: string;
  isSelected: boolean;
  isPreviewFocused: boolean;
  formatValue: (value: number) => string;
  onSelect: () => void;
}) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- WAI-ARIA Listbox + aria-activedescendant 模式由外层 listbox 统一处理键盘导航
    <div
      id={optionId}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 阶段行包含自定义漏斗图形与多列数据，原生 option 元素无法承载
      role="option"
      tabIndex={-1}
      aria-selected={isSelected}
      data-slot="guardrail-stage"
      data-selected={isSelected ? "true" : undefined}
      data-active={isPreviewFocused ? "true" : undefined}
      onClick={onSelect}
      className={cn(
        "grid min-h-[46px] min-w-0 cursor-pointer grid-cols-[minmax(122px,1.08fr)_minmax(112px,1.25fr)_minmax(64px,auto)] items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors duration-(--ui-duration-fast) select-none motion-reduce:transition-none @max-[430px]:grid-cols-[minmax(0,1fr)_minmax(56px,0.8fr)_auto] @max-[430px]:gap-2 @max-[430px]:px-1.5",
        isSelected ? "bg-muted/85" : "hover:bg-muted/45",
        isPreviewFocused && "ring-1.5 ring-ring ring-inset",
      )}
    >
      <GuardrailStageMeta item={item} />
      <FunnelBandGraphic item={item} index={index} />
      <div className="flex shrink-0 flex-col items-end text-right tabular-nums">
        <span className="text-[13px] leading-4.5 font-semibold text-foreground">
          {formatValue(item.passed)}
        </span>
        <span className="text-[11.5px] leading-4 text-muted-foreground">
          {formatGuardrailPercent(item.passRate)}
        </span>
      </div>
    </div>
  );
}

function handleStageListKey(
  event: KeyboardEvent<HTMLDivElement>,
  geometry: readonly GuardrailStageGeometry[],
  activeIndex: number,
  onFocusStage: (id: string | undefined) => void,
  onSelectStage: (id: string) => void,
  onResetPreview: () => void,
) {
  if (geometry.length === 0) return;
  const moveMap: Record<string, number> = {
    ArrowDown: Math.min(geometry.length - 1, activeIndex + 1),
    ArrowUp: Math.max(0, activeIndex - 1),
    Home: 0,
    End: geometry.length - 1,
  };
  if (Object.hasOwn(moveMap, event.key)) {
    event.preventDefault();
    onFocusStage(geometry[moveMap[event.key]!]?.stage.id);
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const target = geometry[activeIndex]?.stage.id;
    if (target) onSelectStage(target);
    return;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    onResetPreview();
  }
}

interface GuardrailStageListProps {
  listboxId: string;
  headingId: string;
  geometry: readonly GuardrailStageGeometry[];
  selectedStageId: string | undefined;
  activeStageId: string | undefined;
  formatValue: (value: number) => string;
  onSelectStage: (stageId: string) => void;
  onFocusStage: (stageId: string | undefined) => void;
  onResetPreview: () => void;
}

function GuardrailStageList(props: GuardrailStageListProps) {
  const { listboxId, headingId, geometry, selectedStageId, activeStageId, formatValue } = props;
  const activeIndex = Math.max(
    0,
    geometry.findIndex((item) => item.stage.id === activeStageId),
  );

  return (
    <div
      id={listboxId}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 漏斗阶段列表包含图形与多列统计，原生 select 无法承载自定义交互内容
      role="listbox"
      aria-labelledby={headingId}
      aria-activedescendant={activeStageId ? `${listboxId}-opt-${activeStageId}` : undefined}
      tabIndex={0}
      onKeyDown={(e) =>
        handleStageListKey(
          e,
          geometry,
          activeIndex,
          props.onFocusStage,
          props.onSelectStage,
          props.onResetPreview,
        )
      }
      onBlur={props.onResetPreview}
      data-slot="guardrail-stages"
      className="flex flex-col gap-0.5 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card"
    >
      {geometry.map((item, index) => (
        <GuardrailStageRow
          key={item.stage.id}
          item={item}
          index={index}
          optionId={`${listboxId}-opt-${item.stage.id}`}
          isSelected={item.stage.id === selectedStageId}
          isPreviewFocused={item.stage.id === activeStageId && item.stage.id !== selectedStageId}
          formatValue={formatValue}
          onSelect={() => props.onSelectStage(item.stage.id)}
        />
      ))}
    </div>
  );
}
interface GuardrailFunnelController {
  selectedStageId: string | undefined;
  activeStageId: string | undefined;
  previewStageId: string | undefined;
  selectedRangeId: string | undefined;
  announce: string;
  selectStage: (stageId: string) => void;
  focusStage: (stageId: string | undefined) => void;
  resetPreview: () => void;
  selectRange: (rangeId: string) => void;
  triggerAction: (stageId: string, exampleId: string, label: string) => void;
}

function resolveValidStageId(
  stages: readonly GuardrailStage[],
  candidate: string | undefined,
): string | undefined {
  if (!candidate) return undefined;
  return stages.some((item) => item.id === candidate) ? candidate : undefined;
}

function useRangeSelection(
  props: Pick<GuardrailFunnelBaseProps, "ranges" | "range" | "defaultRange" | "onRangeChange">,
  labels: GuardrailFunnelLabels,
  setAnnounce: (msg: string) => void,
) {
  const { ranges, range, defaultRange, onRangeChange } = props;
  const [uncontrolledRange, setUncontrolledRange] = useState<string | undefined>(
    () => defaultRange ?? ranges?.[0]?.id,
  );
  const selectedRangeId = range ?? uncontrolledRange ?? ranges?.[0]?.id;

  const selectRange = useCallback(
    (nextRangeId: string) => {
      if (range === undefined) setUncontrolledRange(nextRangeId);
      onRangeChange?.(nextRangeId);
      const found = ranges?.find((item) => item.id === nextRangeId);
      if (found) setAnnounce(labels.announceRange(found.label));
    },
    [labels, onRangeChange, range, ranges, setAnnounce],
  );

  return { selectedRangeId, selectRange };
}

function useGuardrailFunnelState(
  props: GuardrailFunnelBaseProps,
  stages: readonly GuardrailStage[],
  labels: GuardrailFunnelLabels,
): GuardrailFunnelController {
  const { stage, defaultStage, onStageChange, onAction } = props;
  const [uncontrolledStage, setUncontrolledStage] = useState<string | undefined>(() =>
    resolveDefaultStageId(stages, defaultStage),
  );
  const [focusedStageId, setFocusedStageId] = useState<string | undefined>(undefined);
  const [announce, setAnnounce] = useState("");
  const { selectedRangeId, selectRange } = useRangeSelection(props, labels, setAnnounce);

  const selectedStageId =
    resolveValidStageId(stages, stage ?? uncontrolledStage) ??
    resolveDefaultStageId(stages, defaultStage);
  const activeStageId = resolveValidStageId(stages, focusedStageId) ?? selectedStageId;

  const selectStage = useCallback(
    (nextId: string) => {
      if (stage === undefined) setUncontrolledStage(nextId);
      setFocusedStageId(stage === undefined ? nextId : undefined);
      onStageChange?.(nextId);
      const found = stages.find((item) => item.id === nextId);
      if (found) setAnnounce(labels.announceStage(found.label));
    },
    [labels, onStageChange, stage, stages],
  );

  const triggerAction = useCallback(
    (stageId: string, exampleId: string, label: string) => {
      if (!onAction) return;
      onAction(stageId, exampleId);
      setAnnounce(labels.announceAction(label));
    },
    [labels, onAction],
  );

  const resetPreview = useCallback(() => setFocusedStageId(undefined), []);
  return {
    selectedStageId,
    activeStageId,
    previewStageId: activeStageId,
    selectedRangeId,
    announce,
    selectStage,
    focusStage: setFocusedStageId,
    resetPreview,
    selectRange,
    triggerAction,
  };
}
function extractSectionRest<TSource>(props: GuardrailFunnelProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    agent: _a,
    live: _l,
    surface: _sf,
    ranges: _rs,
    range: _r,
    defaultRange: _dr,
    onRangeChange: _orc,
    stage: _sg,
    defaultStage: _ds,
    onStageChange: _osc,
    onAction: _oa,
    detailSlots: _dsl,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function GuardrailFunnelContent({
  props,
  stages,
  labels,
  formatValue,
  controller,
  baseId,
  headingId,
}: {
  props: GuardrailFunnelBaseProps;
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
}) {
  const surface = props.surface ?? "clean";
  const geometry = useMemo(
    () => computeFunnelGeometry(stages, formatValue, labels),
    [formatValue, labels, stages],
  );
  const active = geometry.find((item) => item.stage.id === controller.previewStageId);

  return (
    <>
      <GuardrailStageList
        listboxId={`${baseId}-listbox`}
        headingId={headingId}
        geometry={geometry}
        selectedStageId={controller.selectedStageId}
        activeStageId={controller.activeStageId}
        formatValue={formatValue}
        onSelectStage={controller.selectStage}
        onFocusStage={controller.focusStage}
        onResetPreview={controller.resetPreview}
      />
      <GuardrailDetailPanel
        active={active}
        surface={surface}
        detailSlots={Math.max(1, props.detailSlots ?? 3)}
        defaultResolvedLabel={labels.resolved}
        formatValue={formatValue}
        canTriggerAction={Boolean(props.onAction)}
        onTriggerAction={controller.triggerAction}
      />
    </>
  );
}

function GuardrailDataRegion({
  props,
  status,
  stages,
  labels,
  formatValue,
  controller,
  baseId,
  headingId,
}: {
  props: GuardrailFunnelBaseProps;
  status: "loading" | "empty" | "error" | "success";
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      <GuardrailFunnelContent
        props={props}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
      />
    </DataState>
  );
}

function GuardrailShellBody(p: {
  props: GuardrailFunnelBaseProps;
  status: "loading" | "empty" | "error" | "success";
  stages: readonly GuardrailStage[];
  labels: GuardrailFunnelLabels;
  formatValue: (value: number) => string;
  controller: GuardrailFunnelController;
  baseId: string;
  headingId: string;
  surface: "clean" | "classic";
}) {
  const { props, status, stages, labels, formatValue, controller, baseId, headingId, surface } = p;
  return (
    <>
      <GuardrailHeader
        headingId={headingId}
        title={props.title ?? labels.title}
        agent={props.agent}
        live={props.live ?? false}
        liveLabel={labels.live}
        rangeGroupLabel={labels.rangeGroup}
        surface={surface}
        ranges={props.ranges}
        selectedRangeId={controller.selectedRangeId}
        onSelectRange={controller.selectRange}
      />
      <GuardrailDataRegion
        props={props}
        status={status}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </>
  );
}

export function GuardrailFunnel<TSource = GuardrailFunnelData>(
  props: GuardrailFunnelProps<TSource>,
) {
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const surface = props.surface ?? "clean";
  const data = useAdaptedData(props);
  const stages = data?.stages ?? [];
  const status = resolveDataStatus(props.status, !data || stages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_GUARDRAIL_FUNNEL_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? formatGuardrailCount;
  const controller = useGuardrailFunnelState(props, stages, labels);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="guardrail-funnel"
      data-surface={surface}
      data-status={status}
      className={cn(guardrailFunnelVariants, props.className)}
      {...extractSectionRest(props)}
    >
      <style>{guardrailFunnelMotion}</style>
      <GuardrailShellBody
        props={props}
        status={status}
        stages={stages}
        labels={labels}
        formatValue={formatValue}
        controller={controller}
        baseId={baseId}
        headingId={headingId}
        surface={surface}
      />
    </section>
  );
}
