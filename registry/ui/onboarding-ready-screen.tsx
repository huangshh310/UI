// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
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
import { cva } from "class-variance-authority";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  LifeBuoy,
  MessageSquareText,
  Pencil,
  Rocket,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const onboardingReadyRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingReadyStepBadgeVariants = cva(
  "inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        current: "bg-primary text-primary-foreground",
        upcoming: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "upcoming" },
  },
);

export const onboardingReadyStatusPillVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const onboardingReadyCheckItemVariants = cva(
  "box-border flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs",
  {
    variants: {
      status: {
        passed: "border-border bg-background text-foreground",
        warning: "border-border bg-warning/14 text-warning",
        failed: "border-destructive bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const onboardingReadyScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const onboardingReadyCardClass =
  "box-border flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const onboardingReadyEditBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const onboardingReadyPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 rounded-xl border-0 bg-primary px-5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const onboardingReadySecondaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export type OnboardingReadySectionId = "sources" | "brand" | "tone" | "handoff";

export type OnboardingReadyCheckStatus = "passed" | "warning" | "failed";

export interface OnboardingReadyStep {
  id: string;
  label: string;
  status?: "completed" | "current" | "upcoming";
}

export interface OnboardingReadySourceItem {
  id: string;
  name: string;
  kind?: string;
  itemCount?: number;
  status?: "ready" | "syncing" | "attention";
}

export interface OnboardingReadyBrandSummary {
  name: string;
  shortName: string;
  monogram?: string;
  domain?: string;
  tagline?: string;
}

export interface OnboardingReadyToneSummary {
  assistantName: string;
  toneLabel: string;
  lengthLabel: string;
  styleNote?: string;
}

export interface OnboardingReadyHandoffSummary {
  targetName: string;
  team?: string;
  sla?: string;
  fallbackChannel?: string;
  triggers?: readonly string[];
}

export interface OnboardingReadyCheckItem {
  id: string;
  label: string;
  detail?: string;
  status: OnboardingReadyCheckStatus;
  sectionId?: OnboardingReadySectionId;
}

export interface OnboardingReadyLaunchPayload {
  assistantName: string;
  brandName: string;
  sourceCount: number;
  passedChecks: number;
  totalChecks: number;
}

export interface OnboardingReadyScreenData {
  title?: string;
  subtitle?: string;
  stepNumber?: number;
  totalSteps?: number;
  steps?: readonly OnboardingReadyStep[];
  sources?: readonly OnboardingReadySourceItem[];
  brand?: OnboardingReadyBrandSummary;
  tone?: OnboardingReadyToneSummary;
  handoff?: OnboardingReadyHandoffSummary;
  checks?: readonly OnboardingReadyCheckItem[];
}

export interface OnboardingReadyScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  stepsNavLabel: string;
  stepProgress: (current: string, total: string) => string;
  readyStatusBadge: string;
  editAction: string;
  editSectionAriaLabel: (sectionTitle: string) => string;
  sourcesCardTitle: string;
  sourcesCardDescription: string;
  sourcesCountSummary: (count: string) => string;
  sourceItemsCount: (count: string) => string;
  sourceStatusReady: string;
  sourceStatusSyncing: string;
  sourceStatusAttention: string;
  sourcesEmptyHint: string;
  brandCardTitle: string;
  brandCardDescription: string;
  brandNameField: string;
  brandShortNameField: string;
  brandDomainField: string;
  brandEmptyHint: string;
  toneCardTitle: string;
  toneCardDescription: string;
  toneAssistantField: string;
  toneStyleField: string;
  toneLengthField: string;
  toneEmptyHint: string;
  handoffCardTitle: string;
  handoffCardDescription: string;
  handoffTargetField: string;
  handoffSlaField: string;
  handoffTriggersField: string;
  handoffEmptyHint: string;
  readinessBarTitle: string;
  readinessBarProgress: (passed: string, total: string) => string;
  readinessPassedBadge: string;
  readinessWarningBadge: string;
  readinessFailedBadge: string;
  readinessFixAction: string;
  backAction: string;
  launchAssistantAction: string;
  launchedAssistantHint: string;
}

export interface OnboardingReadyScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  launched?: boolean;
  defaultLaunched?: boolean;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
  onLaunchAssistant?: (payload: OnboardingReadyLaunchPayload) => void;
  onBack?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingReadyScreenLabels>;
}

export type OnboardingReadyScreenProps<TSource = OnboardingReadyScreenData> =
  OnboardingReadyScreenBaseProps & DataSourceProps<OnboardingReadyScreenData, TSource>;
const DEFAULT_ONBOARDING_READY_LABELS: OnboardingReadyScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "配置摘要与上线就绪",
  defaultSubtitle: "核对前序全部配置与上线前自检状态，确认无误后即可激活 AI 助手并进入控制台。",
  stepsNavLabel: "助手引导步骤",
  stepProgress: (current, total) => `第 ${current} / ${total} 步`,
  readyStatusBadge: "配置已就绪",
  editAction: "编辑",
  editSectionAriaLabel: (sectionTitle) => `编辑${sectionTitle}`,
  sourcesCardTitle: "知识来源清单",
  sourcesCardDescription: "助手回答将优先检索并引用以下已同步知识源。",
  sourcesCountSummary: (count) => `共 ${count} 项来源`,
  sourceItemsCount: (count) => `${count} 篇文档`,
  sourceStatusReady: "已就绪",
  sourceStatusSyncing: "同步中",
  sourceStatusAttention: "待确认",
  sourcesEmptyHint: "尚未接入知识来源，可点击编辑补充。",
  brandCardTitle: "品牌名称与简称",
  brandCardDescription: "用于对外对话窗口标识、欢迎语落款与品牌口径统一。",
  brandNameField: "品牌全称",
  brandShortNameField: "对外简称",
  brandDomainField: "关联域名",
  brandEmptyHint: "尚未填写品牌信息，可点击编辑补充。",
  toneCardTitle: "助手语气与回复长度",
  toneCardDescription: "控制对外应答时的语气边界、结构详略与默认称谓。",
  toneAssistantField: "助手名称",
  toneStyleField: "语气风格",
  toneLengthField: "回复长度",
  toneEmptyHint: "尚未配置语气与回复长度。",
  handoffCardTitle: "人工接管规则",
  handoffCardDescription: "当问题低置信度或触发敏感场景时，按此规则转交人工团队。",
  handoffTargetField: "接管对象",
  handoffSlaField: "响应时效",
  handoffTriggersField: "触发条件",
  handoffEmptyHint: "尚未配置人工接管规则。",
  readinessBarTitle: "上线前自检状态",
  readinessBarProgress: (passed, total) => `${passed} / ${total} 项已通过`,
  readinessPassedBadge: "全部通过",
  readinessWarningBadge: "存在提示项",
  readinessFailedBadge: "存在待修复项",
  readinessFixAction: "去调整",
  backAction: "返回修改",
  launchAssistantAction: "激活助手并进入控制台",
  launchedAssistantHint: "助手已激活，正在进入工作台控制台",
};

const isOnboardingReadyDataEmpty = (data?: OnboardingReadyScreenData): boolean => {
  if (!data) return true;
  const hasSources = Boolean(data.sources && data.sources.length > 0);
  return !hasSources && !data.brand && !data.tone && !data.handoff;
};

const formatOnboardingReadyNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const resolveReadyBrandMonogram = (name: string, monogram?: string): string => {
  const explicit = monogram?.trim().slice(0, 2).toUpperCase();
  if (explicit) return explicit;
  const fromName = name.trim().slice(0, 2).toUpperCase();
  return fromName || "BR";
};

const buildDefaultReadyCheck = (
  id: string,
  label: string,
  passed: boolean,
  sectionId: "sources" | "brand" | "tone" | "handoff",
): OnboardingReadyCheckItem => ({
  id,
  label,
  status: passed ? "passed" : "warning",
  sectionId,
});

const deriveReadyChecks = (
  model: OnboardingReadyScreenData,
  labels: OnboardingReadyScreenLabels,
): readonly OnboardingReadyCheckItem[] => {
  if (model.checks && model.checks.length > 0) return model.checks;
  return [
    buildDefaultReadyCheck(
      "check-sources",
      labels.sourcesCardTitle,
      Boolean(model.sources?.length),
      "sources",
    ),
    buildDefaultReadyCheck(
      "check-brand",
      labels.brandCardTitle,
      Boolean(model.brand?.name),
      "brand",
    ),
    buildDefaultReadyCheck(
      "check-tone",
      labels.toneCardTitle,
      Boolean(model.tone?.assistantName),
      "tone",
    ),
    buildDefaultReadyCheck(
      "check-handoff",
      labels.handoffCardTitle,
      Boolean(model.handoff?.targetName),
      "handoff",
    ),
  ];
};

interface OnboardingReadyCheckStats {
  passed: number;
  warnings: number;
  failed: number;
  total: number;
  percent: number;
}

const summarizeReadyChecks = (
  checks: readonly OnboardingReadyCheckItem[],
): OnboardingReadyCheckStats => {
  let passed = 0;
  let warnings = 0;
  let failed = 0;
  for (const item of checks) {
    if (item.status === "passed") passed += 1;
    else if (item.status === "warning") warnings += 1;
    else failed += 1;
  }
  const total = checks.length;
  const percent = total > 0 ? Math.round((passed / total) * 100) : 0;
  return { passed, warnings, failed, total, percent };
};

const buildReadyLaunchPayload = (
  model: OnboardingReadyScreenData,
  stats: OnboardingReadyCheckStats,
): OnboardingReadyLaunchPayload => ({
  assistantName: model.tone?.assistantName ?? "",
  brandName: model.brand?.name ?? "",
  sourceCount: model.sources?.length ?? 0,
  passedChecks: stats.passed,
  totalChecks: stats.total,
});

const useOnboardingReadyControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripOnboardingReadyProps = (
  props: OnboardingReadyScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    launched: _ln,
    defaultLaunched: _dl,
    onEditSection: _oes,
    onLaunchAssistant: _ola,
    onBack: _ob,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const ReadyStepNav = ({
  steps,
  labels,
}: {
  steps: readonly OnboardingReadyStep[];
  labels: OnboardingReadyScreenLabels;
}) => {
  const navId = useId();
  if (steps.length === 0) return null;

  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-ready-steps"
      className="flex flex-wrap items-center gap-2"
    >
      {steps.map((step, index) => {
        const status = step.status ?? "completed";
        return (
          <div
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs"
          >
            <span className={onboardingReadyStepBadgeVariants({ status })} aria-hidden="true">
              {status === "completed" ? <Check className="size-3" /> : index + 1}
            </span>
            <span
              className={
                status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground"
              }
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
};

interface OnboardingReadyHeaderProps {
  title?: string;
  subtitle?: string;
  stepNumber: number;
  totalSteps: number;
  steps: readonly OnboardingReadyStep[];
  allPassed: boolean;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
}

const OnboardingReadyHeader = ({
  title,
  subtitle,
  stepNumber,
  totalSteps,
  steps,
  allPassed,
  labels,
  formatValue,
}: OnboardingReadyHeaderProps) => (
  <header
    data-slot="onboarding-ready-header"
    className="flex flex-col gap-3 border-b border-border bg-card px-4 py-4 @[640px]:px-6"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <ReadyStepNav steps={steps} labels={labels} />
      <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
        {labels.stepProgress(
          formatOnboardingReadyNumber(stepNumber, formatValue),
          formatOnboardingReadyNumber(totalSteps, formatValue),
        )}
      </span>
    </div>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {title ?? labels.defaultTitle}
          </h2>
          <span
            className={onboardingReadyStatusPillVariants({
              tone: allPassed ? "success" : "warning",
            })}
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {allPassed ? labels.readyStatusBadge : labels.readinessWarningBadge}
          </span>
        </div>
        <p className="m-0 text-xs text-muted-foreground">{subtitle ?? labels.defaultSubtitle}</p>
      </div>
    </div>
  </header>
);
const ReadySummaryCardShell = ({
  sectionId,
  icon,
  title,
  description,
  labels,
  onEdit,
  children,
}: {
  sectionId: OnboardingReadySectionId;
  icon: ReactNode;
  title: string;
  description: string;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
  children: ReactNode;
}) => (
  <section
    data-slot="onboarding-ready-card"
    data-section={sectionId}
    className={onboardingReadyCardClass}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          {icon}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{title}</h2>
          <p className="m-0 text-[11px] text-muted-foreground">{description}</p>
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.editSectionAriaLabel(title)}
        data-slot="onboarding-ready-edit-section"
        onClick={() => onEdit?.(sectionId)}
        className={onboardingReadyEditBtnClass}
      >
        <Pencil className="size-3" aria-hidden="true" />
        {labels.editAction}
      </button>
    </div>
    <div className="flex flex-1 flex-col justify-between gap-2.5 border-t border-border pt-3">
      {children}
    </div>
  </section>
);

const ReadyFieldTile = ({
  label,
  value,
  mono,
  spanFull,
}: {
  label: string;
  value: string;
  mono?: boolean;
  spanFull?: boolean;
}) => (
  <div
    className={
      spanFull
        ? "col-span-2 rounded-xl border border-border bg-background px-3 py-2"
        : "rounded-xl border border-border bg-background px-3 py-2"
    }
  >
    <dt className="text-[11px] text-muted-foreground">{label}</dt>
    <dd
      className={
        mono
          ? "m-0 mt-0.5 font-mono text-xs text-foreground"
          : "m-0 mt-0.5 font-medium text-foreground"
      }
    >
      {value}
    </dd>
  </div>
);

const resolveSourceBadge = (
  status: OnboardingReadySourceItem["status"],
  labels: OnboardingReadyScreenLabels,
): { tone: "success" | "warning" | "muted"; text: string } => {
  if (status === "syncing") return { tone: "warning", text: labels.sourceStatusSyncing };
  if (status === "attention") return { tone: "warning", text: labels.sourceStatusAttention };
  return { tone: "success", text: labels.sourceStatusReady };
};

const ReadySourceListRow = ({
  item,
  labels,
  formatValue,
}: {
  item: OnboardingReadySourceItem;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const badge = resolveSourceBadge(item.status, labels);
  const metaParts = [
    item.kind,
    item.itemCount !== undefined
      ? labels.sourceItemsCount(formatOnboardingReadyNumber(item.itemCount, formatValue))
      : undefined,
  ].filter(Boolean);

  return (
    <li className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate font-medium text-foreground">{item.name}</span>
        <span className="text-[11px] text-muted-foreground">{metaParts.join(" · ")}</span>
      </div>
      <span className={onboardingReadyStatusPillVariants({ tone: badge.tone })}>{badge.text}</span>
    </li>
  );
};

const ReadySourcesCard = ({
  sources,
  labels,
  formatValue,
  onEdit,
}: {
  sources: readonly OnboardingReadySourceItem[];
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="sources"
    icon={<BookOpen className="size-4" aria-hidden="true" />}
    title={labels.sourcesCardTitle}
    description={labels.sourcesCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {sources.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.sourcesEmptyHint}</p>
    ) : (
      <>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {sources.map((item) => (
            <ReadySourceListRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
            />
          ))}
        </ul>
        <p className="m-0 text-[11px] text-muted-foreground">
          {labels.sourcesCountSummary(formatOnboardingReadyNumber(sources.length, formatValue))}
        </p>
      </>
    )}
  </ReadySummaryCardShell>
);

const ReadyBrandCard = ({
  brand,
  labels,
  onEdit,
}: {
  brand?: OnboardingReadyBrandSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="brand"
    icon={<Building2 className="size-4" aria-hidden="true" />}
    title={labels.brandCardTitle}
    description={labels.brandCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!brand ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.brandEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-sm font-semibold text-primary-foreground"
          >
            {resolveReadyBrandMonogram(brand.name, brand.monogram)}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-foreground">{brand.name}</span>
            {brand.tagline && (
              <span className="truncate text-[11px] text-muted-foreground">{brand.tagline}</span>
            )}
          </div>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
          <ReadyFieldTile label={labels.brandNameField} value={brand.name} />
          <ReadyFieldTile label={labels.brandShortNameField} value={brand.shortName} />
          {brand.domain && (
            <ReadyFieldTile label={labels.brandDomainField} value={brand.domain} mono spanFull />
          )}
        </dl>
      </div>
    )}
  </ReadySummaryCardShell>
);
const ReadyToneCard = ({
  tone,
  labels,
  onEdit,
}: {
  tone?: OnboardingReadyToneSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="tone"
    icon={<MessageSquareText className="size-4" aria-hidden="true" />}
    title={labels.toneCardTitle}
    description={labels.toneCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!tone ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.toneEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <dl className="m-0 grid grid-cols-1 gap-2.5 text-xs @[420px]:grid-cols-3">
          <ReadyFieldTile label={labels.toneAssistantField} value={tone.assistantName} />
          <ReadyFieldTile label={labels.toneStyleField} value={tone.toneLabel} />
          <ReadyFieldTile label={labels.toneLengthField} value={tone.lengthLabel} />
        </dl>
        {tone.styleNote && (
          <p className="m-0 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            {tone.styleNote}
          </p>
        )}
      </div>
    )}
  </ReadySummaryCardShell>
);

const ReadyHandoffCard = ({
  handoff,
  labels,
  onEdit,
}: {
  handoff?: OnboardingReadyHandoffSummary;
  labels: OnboardingReadyScreenLabels;
  onEdit?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <ReadySummaryCardShell
    sectionId="handoff"
    icon={<LifeBuoy className="size-4" aria-hidden="true" />}
    title={labels.handoffCardTitle}
    description={labels.handoffCardDescription}
    labels={labels}
    onEdit={onEdit}
  >
    {!handoff ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.handoffEmptyHint}</p>
    ) : (
      <div className="flex flex-col gap-3">
        <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
          <ReadyFieldTile label={labels.handoffTargetField} value={handoff.targetName} />
          <ReadyFieldTile
            label={labels.handoffSlaField}
            value={handoff.sla ?? handoff.fallbackChannel ?? "—"}
            mono
          />
        </dl>
        {handoff.triggers && handoff.triggers.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] text-muted-foreground">{labels.handoffTriggersField}</span>
            <div className="flex flex-wrap gap-1.5">
              {handoff.triggers.map((trigger) => (
                <span
                  key={trigger}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {trigger}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </ReadySummaryCardShell>
);

interface OnboardingReadySummaryGridProps {
  sources: readonly OnboardingReadySourceItem[];
  brand?: OnboardingReadyBrandSummary;
  tone?: OnboardingReadyToneSummary;
  handoff?: OnboardingReadyHandoffSummary;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}

const OnboardingReadySummaryGrid = ({
  sources,
  brand,
  tone,
  handoff,
  labels,
  formatValue,
  onEditSection,
}: OnboardingReadySummaryGridProps) => (
  <div
    data-slot="onboarding-ready-summary-grid"
    className="grid grid-cols-1 gap-4 @[820px]:grid-cols-2"
  >
    <ReadySourcesCard
      sources={sources}
      labels={labels}
      formatValue={formatValue}
      onEdit={onEditSection}
    />
    <ReadyBrandCard brand={brand} labels={labels} onEdit={onEditSection} />
    <ReadyToneCard tone={tone} labels={labels} onEdit={onEditSection} />
    <ReadyHandoffCard handoff={handoff} labels={labels} onEdit={onEditSection} />
  </div>
);
const ReadyCheckIcon = ({ status }: { status: OnboardingReadyCheckItem["status"] }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "warning") {
    return <AlertTriangle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  return <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
};

const resolveSummaryPill = (
  stats: OnboardingReadyCheckStats,
  labels: OnboardingReadyScreenLabels,
): { tone: "success" | "warning" | "destructive"; text: string } => {
  if (stats.failed > 0) return { tone: "destructive", text: labels.readinessFailedBadge };
  if (stats.warnings > 0) return { tone: "warning", text: labels.readinessWarningBadge };
  return { tone: "success", text: labels.readinessPassedBadge };
};

const ReadyCheckRow = ({
  item,
  labels,
  onEditSection,
}: {
  item: OnboardingReadyCheckItem;
  labels: OnboardingReadyScreenLabels;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}) => (
  <li
    data-slot="onboarding-ready-check-item"
    className={onboardingReadyCheckItemVariants({ status: item.status })}
  >
    <div className="flex min-w-0 items-center gap-2">
      <ReadyCheckIcon status={item.status} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{item.label}</span>
        {item.detail && (
          <span className="truncate text-[11px] text-muted-foreground">{item.detail}</span>
        )}
      </div>
    </div>
    {item.status !== "passed" && item.sectionId && (
      <button
        type="button"
        onClick={() => onEditSection?.(item.sectionId!)}
        className={onboardingReadyEditBtnClass}
      >
        {labels.readinessFixAction}
      </button>
    )}
  </li>
);

interface OnboardingReadyCheckBarProps {
  checks: readonly OnboardingReadyCheckItem[];
  stats: OnboardingReadyCheckStats;
  labels: OnboardingReadyScreenLabels;
  formatValue?: (value: number) => string;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
}

const OnboardingReadyCheckBar = ({
  checks,
  stats,
  labels,
  formatValue,
  onEditSection,
}: OnboardingReadyCheckBarProps) => {
  const pill = resolveSummaryPill(stats, labels);

  return (
    <section data-slot="onboarding-ready-check-bar" className={onboardingReadyCardClass}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 shrink-0 text-info" aria-hidden="true" />
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.readinessBarTitle}</h2>
          <span className={onboardingReadyStatusPillVariants({ tone: pill.tone })}>
            {pill.text}
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {labels.readinessBarProgress(
            formatOnboardingReadyNumber(stats.passed, formatValue),
            formatOnboardingReadyNumber(stats.total, formatValue),
          )}
        </span>
      </div>
      <progress
        value={stats.percent}
        max={100}
        aria-label={labels.readinessBarTitle}
        className="sr-only"
      />
      <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          style={{ width: `${stats.percent}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal)"
        />
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 @[720px]:grid-cols-2">
        {checks.map((item) => (
          <ReadyCheckRow key={item.id} item={item} labels={labels} onEditSection={onEditSection} />
        ))}
      </ul>
    </section>
  );
};

interface OnboardingReadyLaunchFooterProps {
  hasBlockingFailure: boolean;
  launched: boolean;
  labels: OnboardingReadyScreenLabels;
  onBack?: () => void;
  onLaunch: () => void;
}

const OnboardingReadyLaunchFooter = ({
  hasBlockingFailure,
  launched,
  labels,
  onBack,
  onLaunch,
}: OnboardingReadyLaunchFooterProps) => (
  <footer
    data-slot="onboarding-ready-footer"
    className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3.5 @[640px]:px-6"
  >
    <button
      type="button"
      data-slot="onboarding-ready-back"
      onClick={onBack}
      className={onboardingReadySecondaryBtnClass}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      {labels.backAction}
    </button>
    <div className="flex flex-wrap items-center gap-3">
      {launched && (
        <output className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          {labels.launchedAssistantHint}
        </output>
      )}
      <button
        type="button"
        disabled={hasBlockingFailure}
        data-slot="onboarding-ready-launch"
        onClick={onLaunch}
        className={onboardingReadyPrimaryBtnClass}
      >
        <Rocket className="size-4" aria-hidden="true" />
        {labels.launchAssistantAction}
      </button>
    </div>
  </footer>
);
const useOnboardingReadyState = <TSource,>(props: OnboardingReadyScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingReadyScreenData, TSource>(props);
  const model = useMemo<OnboardingReadyScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingReadyScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_READY_LABELS, ...props.labels }),
    [props.labels],
  );
  const checks = useMemo(() => deriveReadyChecks(model, labels), [model, labels]);
  const stats = useMemo(() => summarizeReadyChecks(checks), [checks]);
  const [launched, setLaunched] = useOnboardingReadyControlledState<boolean>(
    props.launched,
    props.defaultLaunched ?? false,
  );

  const handleLaunch = useCallback(() => {
    if (stats.failed > 0) return;
    setLaunched(true);
    props.onLaunchAssistant?.(buildReadyLaunchPayload(model, stats));
  }, [model, props, setLaunched, stats]);

  return {
    model,
    labels,
    checks,
    stats,
    launched,
    handleLaunch,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingReadyDataEmpty(adapted)),
  };
};

const OnboardingReadyContentScroll = <TSource,>({
  state,
  formatValue,
  onEditSection,
}: {
  state: ReturnType<typeof useOnboardingReadyState<TSource>>;
  formatValue?: (value: number) => string;
  onEditSection?: OnboardingReadyScreenProps<TSource>["onEditSection"];
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={onboardingReadyScrollClass}
  >
    <OnboardingReadySummaryGrid
      sources={state.model.sources ?? []}
      brand={state.model.brand}
      tone={state.model.tone}
      handoff={state.model.handoff}
      labels={state.labels}
      formatValue={formatValue}
      onEditSection={onEditSection}
    />
    <OnboardingReadyCheckBar
      checks={state.checks}
      stats={state.stats}
      labels={state.labels}
      formatValue={formatValue}
      onEditSection={onEditSection}
    />
  </div>
);

const OnboardingReadyBody = <TSource,>({
  state,
  formatValue,
  onEditSection,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingReadyState<TSource>>;
  formatValue?: (value: number) => string;
  onEditSection?: OnboardingReadyScreenProps<TSource>["onEditSection"];
  onBack?: () => void;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <OnboardingReadyHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      stepNumber={state.model.stepNumber ?? 4}
      totalSteps={state.model.totalSteps ?? 4}
      steps={state.model.steps ?? []}
      allPassed={state.stats.failed === 0 && state.stats.warnings === 0}
      labels={state.labels}
      formatValue={formatValue}
    />
    <OnboardingReadyContentScroll
      state={state}
      formatValue={formatValue}
      onEditSection={onEditSection}
    />
    <OnboardingReadyLaunchFooter
      hasBlockingFailure={state.stats.failed > 0}
      launched={state.launched}
      labels={state.labels}
      onBack={onBack}
      onLaunch={state.handleLaunch}
    />
  </div>
);

export const OnboardingReadyScreen = <TSource = OnboardingReadyScreenData,>(
  props: OnboardingReadyScreenProps<TSource>,
) => {
  const state = useOnboardingReadyState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingReadyProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-ready-screen"
      className={cn(onboardingReadyRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <OnboardingReadyBody
          state={state}
          formatValue={props.formatValue}
          onEditSection={props.onEditSection}
          onBack={props.onBack}
        />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
