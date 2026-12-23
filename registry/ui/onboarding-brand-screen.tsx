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
import { ArrowLeft, ArrowRight, Bot, MessageSquare, Plus, Sparkles, Tag, X } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const onboardingBrandRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingBrandInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border-0 bg-card px-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandTextareaClass =
  "box-border w-full min-w-0 resize-y rounded-lg border-0 bg-card px-3 py-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandPrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandSecondaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandAdoptBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingBrandChipClass =
  "box-border inline-flex max-w-full items-center gap-1.5 rounded-[5px] bg-secondary/75 px-2 py-1 text-xs font-medium text-foreground";

export const onboardingBrandPreviewCardClass =
  "box-border flex w-full max-w-md flex-col gap-4 rounded-xl bg-card p-5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]";
export interface OnboardingBrandValue {
  companyName: string;
  aliases: string[];
  greeting?: string;
  assistantTitle?: string;
  monogram?: string;
}

export interface OnboardingBrandScreenData {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  sourceDomain?: string;
  companyName?: string;
  aliases?: readonly string[];
  recommendedAliases?: readonly string[];
  greeting?: string;
  assistantTitle?: string;
  monogram?: string;
  samplePrompt?: string;
}

export interface OnboardingBrandScreenLabels extends DataStateLabels {
  defaultStepBadge: string;
  defaultTitle: string;
  companyNameLabel: string;
  companyNamePlaceholder: string;
  companyNameError: string;
  aliasesLabel: string;
  aliasesHint: string;
  aliasInputLabel: string;
  aliasInputPlaceholder: string;
  addAliasAction: string;
  aliasDuplicateError: string;
  recommendedHeading: string;
  recommendedFromDomain: (domain: string) => string;
  recommendedAllAdopted: string;
  adoptAliasLabel: (alias: string) => string;
  removeAliasLabel: (alias: string) => string;
  greetingLabel: string;
  greetingPlaceholder: string;
  backAction: string;
  continueAction: string;
  previewBadge: string;
  previewDefaultName: string;
  previewAssistantSuffix: string;
  previewAliasesHeading: string;
  previewAliasesEmpty: string;
  previewAliasCount: (count: string) => string;
  previewDefaultGreeting: (brandName: string) => string;
  previewSampleHeading: string;
  previewSampleFallback: (keyword: string) => string;
}

export interface OnboardingBrandScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  brand?: OnboardingBrandValue;
  defaultBrand?: Partial<OnboardingBrandValue>;
  onChangeBrand?: (value: OnboardingBrandValue) => void;
  onContinue?: (value: OnboardingBrandValue) => void;
  onBack?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingBrandScreenLabels>;
}

export type OnboardingBrandScreenProps<TSource = OnboardingBrandScreenData> =
  OnboardingBrandScreenBaseProps & DataSourceProps<OnboardingBrandScreenData, TSource>;
const DEFAULT_ONBOARDING_BRAND_LABELS: OnboardingBrandScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultStepBadge: "步骤 2 / 2 · 品牌身份",
  defaultTitle: "设置企业名称与常用简称",
  companyNameLabel: "企业或产品全称",
  companyNamePlaceholder: "输入完整的企业或产品名称",
  companyNameError: "请输入企业或产品全称后再继续。",
  aliasesLabel: "客户常用简称与别名",
  aliasesHint: "当客户在对话中提及以下任意简称、缩写或别名时，助手会自动识别为同一品牌。",
  aliasInputLabel: "新增品牌简称",
  aliasInputPlaceholder: "输入简称后按回车或点击添加",
  addAliasAction: "添加",
  aliasDuplicateError: "该品牌简称已存在。",
  recommendedHeading: "来自网站的推荐简称",
  recommendedFromDomain: (domain) => `提取自 ${domain}`,
  recommendedAllAdopted: "网站推荐简称已全部采纳。",
  adoptAliasLabel: (alias) => `采纳推荐简称 ${alias}`,
  removeAliasLabel: (alias) => `移除简称 ${alias}`,
  greetingLabel: "助手欢迎开场白（选填）",
  greetingPlaceholder: "输入访客开启对话时展示的首条问候语",
  backAction: "返回上一步",
  continueAction: "保存并完成配置",
  previewBadge: "助手身份实时预览",
  previewDefaultName: "未命名品牌",
  previewAssistantSuffix: "智能助手",
  previewAliasesHeading: "已识别别名",
  previewAliasesEmpty: "暂未配置常用简称",
  previewAliasCount: (count) => `${count} 个别名`,
  previewDefaultGreeting: (brandName) =>
    `您好，我是 ${brandName} 的智能助手，可以为您解答产品能力、部署方案与使用文档问题。`,
  previewSampleHeading: "识别效果预览",
  previewSampleFallback: (keyword) => `“请问 ${keyword} 支持私有化部署和单点登录吗？”`,
};

const isOnboardingBrandDataEmpty = (data?: OnboardingBrandScreenData): boolean => {
  if (!data) return true;
  const hasAliases = (data.aliases?.length ?? 0) > 0;
  const hasRecommended = (data.recommendedAliases?.length ?? 0) > 0;
  return !data.title && !data.companyName && !hasAliases && !hasRecommended;
};

const formatBrandNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const resolveBrandStepProgress = (stepBadge?: string): number => {
  if (!stepBadge || stepBadge.length > 80) return 100;
  const match = /(\d+)\s*\/\s*(\d+)/.exec(stepBadge);
  if (!match) return 100;
  const current = Number(match[1]);
  const total = Number(match[2]);
  if (!total || current <= 0) return 100;
  return Math.min(100, Math.max(8, Math.round((current / total) * 100)));
};

const normalizeBrandAliases = (aliases?: readonly string[]): string[] => {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of aliases ?? []) {
    const trimmed = raw.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
};

const buildInitialBrandValue = (
  data: OnboardingBrandScreenData,
  defaultBrand?: Partial<OnboardingBrandValue>,
): OnboardingBrandValue => {
  const merged = { ...data, ...defaultBrand };
  return {
    companyName: merged.companyName ?? "",
    aliases: normalizeBrandAliases(merged.aliases),
    greeting: merged.greeting ?? "",
    assistantTitle: merged.assistantTitle,
    monogram: merged.monogram,
  };
};

const hasBrandAlias = (aliases: readonly string[], candidate: string): boolean => {
  const key = candidate.trim().toLowerCase();
  return aliases.some((item) => item.trim().toLowerCase() === key);
};

const deriveBrandMonogram = (brand: OnboardingBrandValue): string => {
  if (brand.monogram && brand.monogram.trim())
    return brand.monogram.trim().slice(0, 2).toUpperCase();
  const cleaned = brand.companyName.trim();
  if (!cleaned) return "AI";
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0]![0] ?? ""}${words[1]![0] ?? ""}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
};

const stripOnboardingBrandProps = (
  props: OnboardingBrandScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    brand: _br,
    defaultBrand: _dbr,
    onChangeBrand: _ocb,
    onContinue: _oc,
    onBack: _ob,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const BrandAliasChips = ({
  aliases,
  labels,
  onRemove,
}: {
  aliases: readonly string[];
  labels: OnboardingBrandScreenLabels;
  onRemove: (alias: string) => void;
}) => {
  if (aliases.length === 0) return null;
  return (
    <ul
      data-slot="onboarding-brand-alias-chips"
      className="m-0 flex list-none flex-wrap gap-1.5 p-0"
    >
      {aliases.map((alias) => (
        <li key={alias} className={onboardingBrandChipClass}>
          <span className="truncate">{alias}</span>
          <button
            type="button"
            aria-label={labels.removeAliasLabel(alias)}
            onClick={() => onRemove(alias)}
            className="box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
};

const BrandRecommendedButtons = ({
  remaining,
  labels,
  onAdopt,
}: {
  remaining: readonly string[];
  labels: OnboardingBrandScreenLabels;
  onAdopt: (alias: string) => void;
}) => {
  if (remaining.length === 0) {
    return <p className="m-0 text-xs text-muted-foreground">{labels.recommendedAllAdopted}</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {remaining.map((alias) => (
        <button
          key={alias}
          type="button"
          aria-label={labels.adoptAliasLabel(alias)}
          onClick={() => onAdopt(alias)}
          className={onboardingBrandAdoptBtnClass}
        >
          <Plus className="size-3 text-info" aria-hidden="true" />
          <span>{alias}</span>
        </button>
      ))}
    </div>
  );
};

const BrandRecommendedAliases = ({
  recommendedAliases,
  currentAliases,
  sourceDomain,
  labels,
  onAdopt,
}: {
  recommendedAliases: readonly string[];
  currentAliases: readonly string[];
  sourceDomain?: string;
  labels: OnboardingBrandScreenLabels;
  onAdopt: (alias: string) => void;
}) => {
  if (recommendedAliases.length === 0) return null;
  const remaining = recommendedAliases.filter((alias) => !hasBrandAlias(currentAliases, alias));
  return (
    <div
      data-slot="onboarding-brand-recommended"
      className="flex flex-col gap-2 rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Sparkles className="size-3.5 text-info" aria-hidden="true" />
          <span>{labels.recommendedHeading}</span>
        </span>
        {sourceDomain && (
          <span className="font-mono text-[11px] text-muted-foreground">
            {labels.recommendedFromDomain(sourceDomain)}
          </span>
        )}
      </div>
      <BrandRecommendedButtons remaining={remaining} labels={labels} onAdopt={onAdopt} />
    </div>
  );
};

const BrandAliasErrorNotice = ({ message }: { message: string }) =>
  message ? (
    <p
      role="alert"
      className="m-0 rounded-lg bg-destructive/12 px-3 py-1.5 text-xs text-destructive"
    >
      {message}
    </p>
  ) : null;

const BrandAliasInputRow = ({
  aliasInput,
  aliasError,
  labels,
  onAliasInputChange,
  onAddAlias,
}: {
  aliasInput: string;
  aliasError: string;
  labels: OnboardingBrandScreenLabels;
  onAliasInputChange: (value: string) => void;
  onAddAlias: () => void;
}) => {
  const aliasInputId = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={aliasInputId} className="text-xs font-medium text-foreground">
          {labels.aliasesLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.aliasesHint}</p>
      </div>
      <div className="flex gap-2">
        <input
          id={aliasInputId}
          type="text"
          value={aliasInput}
          onChange={(event) => onAliasInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            onAddAlias();
          }}
          placeholder={labels.aliasInputPlaceholder}
          aria-label={labels.aliasInputLabel}
          className={onboardingBrandInputClass}
        />
        <button type="button" onClick={onAddAlias} className={onboardingBrandSecondaryBtnClass}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{labels.addAliasAction}</span>
        </button>
      </div>
      <BrandAliasErrorNotice message={aliasError} />
    </div>
  );
};
const BrandFormHeader = ({
  stepBadge,
  title,
  subtitle,
  labels,
}: {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  labels: OnboardingBrandScreenLabels;
}) => {
  const badgeText = stepBadge ?? labels.defaultStepBadge;
  const progress = resolveBrandStepProgress(badgeText);
  return (
    <header className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${progress}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="w-fit rounded-[5px] bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {badgeText}
        </span>
        <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        {subtitle && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </header>
  );
};

const BrandCompanyField = ({
  companyName,
  nameError,
  labels,
  onCompanyNameChange,
}: {
  companyName: string;
  nameError: string;
  labels: OnboardingBrandScreenLabels;
  onCompanyNameChange: (value: string) => void;
}) => {
  const companyId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={companyId} className="text-xs font-medium text-foreground">
        {labels.companyNameLabel}
      </label>
      <input
        id={companyId}
        type="text"
        value={companyName}
        onChange={(event) => onCompanyNameChange(event.target.value)}
        placeholder={labels.companyNamePlaceholder}
        aria-invalid={nameError ? true : undefined}
        className={onboardingBrandInputClass}
      />
      {nameError && (
        <p
          role="alert"
          className="m-0 rounded-lg bg-destructive/12 px-3 py-1.5 text-xs text-destructive"
        >
          {nameError}
        </p>
      )}
    </div>
  );
};

const BrandGreetingField = ({
  greeting,
  labels,
  onGreetingChange,
}: {
  greeting: string;
  labels: OnboardingBrandScreenLabels;
  onGreetingChange: (value: string) => void;
}) => {
  const greetingId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={greetingId} className="text-xs font-medium text-foreground">
        {labels.greetingLabel}
      </label>
      <textarea
        id={greetingId}
        rows={2}
        value={greeting}
        onChange={(event) => onGreetingChange(event.target.value)}
        placeholder={labels.greetingPlaceholder}
        className={onboardingBrandTextareaClass}
      />
    </div>
  );
};

const BrandFormFooter = ({
  labels,
  onBack,
  onContinue,
}: {
  labels: OnboardingBrandScreenLabels;
  onBack?: () => void;
  onContinue: () => void;
}) => (
  <footer className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-border/60 pt-4">
    <button
      type="button"
      onClick={onBack}
      className={cn(onboardingBrandSecondaryBtnClass, "h-10 px-3.5")}
    >
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      <span>{labels.backAction}</span>
    </button>
    <button
      type="button"
      onClick={onContinue}
      className={cn(onboardingBrandPrimaryBtnClass, "flex-1")}
    >
      <span>{labels.continueAction}</span>
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </button>
  </footer>
);

interface OnboardingBrandFormPaneProps {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  sourceDomain?: string;
  brand: OnboardingBrandValue;
  recommendedAliases: readonly string[];
  aliasInput: string;
  aliasError: string;
  nameError: string;
  labels: OnboardingBrandScreenLabels;
  onCompanyNameChange: (value: string) => void;
  onGreetingChange: (value: string) => void;
  onAliasInputChange: (value: string) => void;
  onAddAlias: () => void;
  onAdoptAlias: (alias: string) => void;
  onRemoveAlias: (alias: string) => void;
  onBack?: () => void;
  onContinue: () => void;
}

const OnboardingBrandFormPane = (p: OnboardingBrandFormPaneProps) => (
  <section
    data-slot="onboarding-brand-form-pane"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="box-border flex min-h-0 min-w-0 flex-col overflow-y-auto border-b border-border/60 bg-card p-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:border-r @[880px]:border-b-0 @[880px]:p-8"
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5">
      <BrandFormHeader
        stepBadge={p.stepBadge}
        title={p.title}
        subtitle={p.subtitle}
        labels={p.labels}
      />
      <BrandCompanyField
        companyName={p.brand.companyName}
        nameError={p.nameError}
        labels={p.labels}
        onCompanyNameChange={p.onCompanyNameChange}
      />
      <div className="flex flex-col gap-2.5">
        <BrandAliasInputRow
          aliasInput={p.aliasInput}
          aliasError={p.aliasError}
          labels={p.labels}
          onAliasInputChange={p.onAliasInputChange}
          onAddAlias={p.onAddAlias}
        />
        <BrandAliasChips aliases={p.brand.aliases} labels={p.labels} onRemove={p.onRemoveAlias} />
        <BrandRecommendedAliases
          recommendedAliases={p.recommendedAliases}
          currentAliases={p.brand.aliases}
          sourceDomain={p.sourceDomain}
          labels={p.labels}
          onAdopt={p.onAdoptAlias}
        />
      </div>
      <BrandGreetingField
        greeting={p.brand.greeting ?? ""}
        labels={p.labels}
        onGreetingChange={p.onGreetingChange}
      />
      <BrandFormFooter labels={p.labels} onBack={p.onBack} onContinue={p.onContinue} />
    </div>
  </section>
);
interface OnboardingBrandPreviewPaneProps {
  brand: OnboardingBrandValue;
  samplePrompt?: string;
  labels: OnboardingBrandScreenLabels;
  formatValue?: (value: number) => string;
}

const BrandPreviewIdentity = ({
  brand,
  displayName,
  labels,
}: {
  brand: OnboardingBrandValue;
  displayName: string;
  labels: OnboardingBrandScreenLabels;
}) => (
  <div className="flex items-center gap-3">
    <span
      data-slot="onboarding-brand-monogram"
      aria-hidden="true"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-sm font-semibold text-primary-foreground"
    >
      {deriveBrandMonogram(brand)}
    </span>
    <div className="min-w-0">
      <h2
        data-slot="onboarding-brand-preview-name"
        className="m-0 truncate text-base font-semibold text-foreground"
      >
        {displayName}
      </h2>
      <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
        {brand.assistantTitle ?? `${displayName} · ${labels.previewAssistantSuffix}`}
      </p>
    </div>
  </div>
);

const BrandPreviewAliases = ({
  aliases,
  labels,
  formatValue,
}: {
  aliases: readonly string[];
  labels: OnboardingBrandScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
    <div className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Tag className="size-3" aria-hidden="true" />
        <span>{labels.previewAliasesHeading}</span>
      </span>
      <span className="font-mono text-[11px] text-muted-foreground">
        {labels.previewAliasCount(formatBrandNumber(aliases.length, formatValue))}
      </span>
    </div>
    {aliases.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.previewAliasesEmpty}</p>
    ) : (
      <div data-slot="onboarding-brand-preview-aliases" className="flex flex-wrap gap-1.5">
        {aliases.map((alias) => (
          <span
            key={alias}
            className="rounded-[5px] bg-secondary/75 px-2 py-0.5 text-[11px] font-medium text-foreground"
          >
            {alias}
          </span>
        ))}
      </div>
    )}
  </div>
);

const BrandPreviewGreeting = ({
  greetingText,
  promptText,
  labels,
}: {
  greetingText: string;
  promptText: string;
  labels: OnboardingBrandScreenLabels;
}) => (
  <div className="flex flex-col gap-2 border-t border-border/60 pt-3.5">
    <div
      data-slot="onboarding-brand-preview-greeting"
      className="rounded-xl bg-secondary/35 px-3.5 py-3 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      {greetingText}
    </div>
    <div className="flex items-start gap-2 rounded-xl bg-secondary/50 px-3 py-2 text-[11px] text-muted-foreground">
      <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
      <div className="min-w-0">
        <span className="font-medium text-foreground">{labels.previewSampleHeading}：</span>
        <span>{promptText}</span>
      </div>
    </div>
  </div>
);

const OnboardingBrandPreviewPane = ({
  brand,
  samplePrompt,
  labels,
  formatValue,
}: OnboardingBrandPreviewPaneProps) => {
  const regionId = useId();
  const displayName = brand.companyName.trim() || labels.previewDefaultName;
  const greetingText = brand.greeting?.trim() || labels.previewDefaultGreeting(displayName);
  const highlightAlias = brand.aliases[0] ?? displayName;
  const promptText = samplePrompt?.trim() || labels.previewSampleFallback(highlightAlias);

  return (
    <section
      data-slot="onboarding-brand-preview-pane"
      aria-label={`${labels.previewBadge} (${regionId})`}
      className="box-border flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-secondary/35 p-5 @[880px]:p-8"
    >
      <article
        data-slot="onboarding-brand-preview-card"
        className={onboardingBrandPreviewCardClass}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
            <Bot className="size-3" aria-hidden="true" />
            <span>{labels.previewBadge}</span>
          </span>
        </div>
        <BrandPreviewIdentity brand={brand} displayName={displayName} labels={labels} />
        <BrandPreviewAliases aliases={brand.aliases} labels={labels} formatValue={formatValue} />
        <BrandPreviewGreeting greetingText={greetingText} promptText={promptText} labels={labels} />
      </article>
    </section>
  );
};
const useBrandMutations = <TSource,>(
  props: OnboardingBrandScreenProps<TSource>,
  brand: OnboardingBrandValue,
  labels: OnboardingBrandScreenLabels,
  setInternalBrand: (next: OnboardingBrandValue) => void,
  setAliasError: (msg: string) => void,
  setNameError: (msg: string) => void,
) => {
  const commitBrand = useCallback(
    (next: OnboardingBrandValue) => {
      if (props.brand === undefined) setInternalBrand(next);
      props.onChangeBrand?.(next);
    },
    [props, setInternalBrand],
  );

  const addAliasValue = useCallback(
    (rawAlias: string): boolean => {
      const cleaned = rawAlias.trim();
      if (!cleaned) return false;
      if (hasBrandAlias(brand.aliases, cleaned)) {
        setAliasError(labels.aliasDuplicateError);
        return false;
      }
      setAliasError("");
      commitBrand({ ...brand, aliases: [...brand.aliases, cleaned] });
      return true;
    },
    [brand, commitBrand, labels.aliasDuplicateError, setAliasError],
  );

  const removeAliasValue = useCallback(
    (alias: string) => {
      commitBrand({ ...brand, aliases: brand.aliases.filter((item) => item !== alias) });
    },
    [brand, commitBrand],
  );

  const handleContinue = useCallback(() => {
    if (!brand.companyName.trim()) {
      setNameError(labels.companyNameError);
      return;
    }
    setNameError("");
    props.onContinue?.({ ...brand, companyName: brand.companyName.trim() });
  }, [brand, labels.companyNameError, props, setNameError]);

  return { commitBrand, addAliasValue, removeAliasValue, handleContinue };
};

const useOnboardingBrandState = <TSource,>(props: OnboardingBrandScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingBrandScreenData, TSource>(props);
  const model = useMemo<OnboardingBrandScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingBrandScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_BRAND_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalBrand, setInternalBrand] = useState<OnboardingBrandValue>(() =>
    buildInitialBrandValue(model, props.defaultBrand),
  );
  const brand = props.brand ?? internalBrand;
  const [aliasInput, setAliasInput] = useState("");
  const [aliasError, setAliasError] = useState("");
  const [nameError, setNameError] = useState("");
  const actions = useBrandMutations(
    props,
    brand,
    labels,
    setInternalBrand,
    setAliasError,
    setNameError,
  );

  const handleAddAlias = useCallback(() => {
    if (actions.addAliasValue(aliasInput)) setAliasInput("");
  }, [actions, aliasInput]);

  return {
    model,
    labels,
    brand,
    aliasInput,
    setAliasInput,
    aliasError,
    setAliasError,
    nameError,
    setNameError,
    ...actions,
    handleAddAlias,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingBrandDataEmpty(adapted)),
  };
};

const OnboardingBrandBody = <TSource,>({
  state,
  onBack,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingBrandState<TSource>>;
  onBack?: () => void;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-[minmax(360px,48%)_minmax(0,1fr)]">
    <OnboardingBrandFormPane
      stepBadge={state.model.stepBadge}
      title={state.model.title}
      subtitle={state.model.subtitle}
      sourceDomain={state.model.sourceDomain}
      brand={state.brand}
      recommendedAliases={state.model.recommendedAliases ?? []}
      aliasInput={state.aliasInput}
      aliasError={state.aliasError}
      nameError={state.nameError}
      labels={state.labels}
      onCompanyNameChange={(companyName) => {
        if (state.nameError) state.setNameError("");
        state.commitBrand({ ...state.brand, companyName });
      }}
      onGreetingChange={(greeting) => state.commitBrand({ ...state.brand, greeting })}
      onAliasInputChange={(value) => {
        state.setAliasInput(value);
        if (state.aliasError) state.setAliasError("");
      }}
      onAddAlias={state.handleAddAlias}
      onAdoptAlias={state.addAliasValue}
      onRemoveAlias={state.removeAliasValue}
      onBack={onBack}
      onContinue={state.handleContinue}
    />
    <OnboardingBrandPreviewPane
      brand={state.brand}
      samplePrompt={state.model.samplePrompt}
      labels={state.labels}
      formatValue={formatValue}
    />
  </div>
);

export const OnboardingBrandScreen = <TSource = OnboardingBrandScreenData,>(
  props: OnboardingBrandScreenProps<TSource>,
) => {
  const s = useOnboardingBrandState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingBrandProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-brand-screen"
      className={cn(onboardingBrandRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingBrandBody state={s} onBack={props.onBack} formatValue={props.formatValue} />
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
