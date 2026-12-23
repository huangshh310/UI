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
import { ArrowLeft, ArrowRight, Check, RotateCcw, Send, Sparkles } from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const onboardingToneRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const onboardingToneStepBadgeVariants = cva(
  "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] font-mono text-[10px] font-semibold",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        current: "bg-primary text-primary-foreground",
        upcoming: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "upcoming" },
  },
);

export const onboardingToneChoiceCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-1 rounded-xl border-0 p-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card text-foreground shadow-[0_0_0_1.5px_var(--ui-primary),0_1px_2px_rgba(0,0,0,0.04)]",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingToneSegmentVariants = cva(
  "box-border flex flex-1 cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-lg border-0 px-2.5 py-2 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingToneHandoffRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border-0 px-3 py-2.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card text-foreground shadow-[0_0_0_1.5px_var(--ui-primary),0_1px_2px_rgba(0,0,0,0.04)]",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const onboardingToneBubbleVariants = cva(
  "box-border max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto bg-primary text-primary-foreground",
        assistant: "mr-auto bg-secondary/45 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { role: "assistant" },
  },
);

export const onboardingToneScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card p-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:p-8";

export const onboardingToneChatScrollClass =
  "flex min-h-[260px] flex-1 flex-col gap-3 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const onboardingToneCardClass = "box-border flex min-w-0 flex-col gap-2.5 bg-card";

export const onboardingToneInputClass =
  "box-border h-9 w-full min-w-0 rounded-lg border-0 bg-card px-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const onboardingTonePrimaryBtnClass =
  "box-border inline-flex h-10 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const onboardingToneSecondaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const onboardingTonePromptChipClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type OnboardingToneStyle = "professional" | "friendly" | "concise" | "consultative";

export type OnboardingResponseLength = "short" | "balanced" | "detailed";

export interface OnboardingToneStep {
  id: string;
  label: string;
  status?: "completed" | "current" | "upcoming";
}

export interface OnboardingToneOption {
  id: OnboardingToneStyle;
  label: string;
  description: string;
  badge?: string;
}

export interface OnboardingLengthOption {
  id: OnboardingResponseLength;
  label: string;
  description: string;
  hint?: string;
}

export interface OnboardingHandoffTarget {
  id: string;
  name: string;
  role?: string;
  description?: string;
  sla?: string;
  monogram?: string;
}

export interface OnboardingToneConfig {
  assistantName: string;
  tone: OnboardingToneStyle;
  responseLength: OnboardingResponseLength;
  handoffTargetId: string;
}

export interface OnboardingToneMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  prompt?: string;
  timestamp?: string;
  handoffSuggested?: boolean;
}

export type OnboardingToneReplyMatrix = Partial<
  Record<OnboardingToneStyle, Partial<Record<OnboardingResponseLength, string>>>
>;

export interface OnboardingToneScreenData {
  title?: string;
  subtitle?: string;
  stepNumber?: number;
  totalSteps?: number;
  steps?: readonly OnboardingToneStep[];
  config?: Partial<OnboardingToneConfig>;
  toneOptions?: readonly OnboardingToneOption[];
  lengthOptions?: readonly OnboardingLengthOption[];
  handoffTargets?: readonly OnboardingHandoffTarget[];
  samplePrompts?: readonly string[];
  initialMessages?: readonly OnboardingToneMessage[];
  previewReplies?: OnboardingToneReplyMatrix;
}

export interface OnboardingToneScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  stepsNavLabel: string;
  stepProgress: (current: string, total: string) => string;
  assistantNameLabel: string;
  assistantNameHint: string;
  assistantNamePlaceholder: string;
  assistantNameRequiredError: string;
  toneSectionLabel: string;
  toneSectionHint: string;
  lengthSectionLabel: string;
  lengthSectionHint: string;
  handoffSectionLabel: string;
  handoffSectionHint: string;
  handoffEmptyHint: string;
  backAction: string;
  continueAction: string;
  previewHeading: string;
  previewSubtitle: string;
  previewLiveBadge: string;
  resetPreviewAction: string;
  samplePromptsLabel: string;
  testInputLabel: string;
  testInputPlaceholder: string;
  sendTestAction: string;
  handoffNoticePrefix: (targetName: string) => string;
  toneProfessionalLabel: string;
  toneProfessionalDesc: string;
  toneFriendlyLabel: string;
  toneFriendlyDesc: string;
  toneConciseLabel: string;
  toneConciseDesc: string;
  toneConsultativeLabel: string;
  toneConsultativeDesc: string;
  lengthShortLabel: string;
  lengthShortDesc: string;
  lengthBalancedLabel: string;
  lengthBalancedDesc: string;
  lengthDetailedLabel: string;
  lengthDetailedDesc: string;
}

export interface OnboardingToneScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  config?: OnboardingToneConfig;
  defaultConfig?: Partial<OnboardingToneConfig>;
  onChangeConfig?: (config: OnboardingToneConfig) => void;
  onContinue?: (config: OnboardingToneConfig) => void;
  onBack?: () => void;
  onSendTestPrompt?: (prompt: string, config: OnboardingToneConfig) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingToneScreenLabels>;
}

export type OnboardingToneScreenProps<TSource = OnboardingToneScreenData> =
  OnboardingToneScreenBaseProps & DataSourceProps<OnboardingToneScreenData, TSource>;
const DEFAULT_ONBOARDING_TONE_LABELS: OnboardingToneScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "配置助手人设、语气与人工转接",
  defaultSubtitle: "定义助手的名称、表达风格与回复详略，并在右侧实时试聊确认最终回复口吻。",
  stepsNavLabel: "助手引导步骤",
  stepProgress: (current, total) => `第 ${current} / ${total} 步`,
  assistantNameLabel: "助手名称",
  assistantNameHint: "展示在对话窗口顶栏、消息落款与嵌入部件中。",
  assistantNamePlaceholder: "例如：产品顾问助手",
  assistantNameRequiredError: "请输入助手名称后再继续。",
  toneSectionLabel: "语气风格",
  toneSectionHint: "决定助手面对用户咨询时的用词边界与情绪温度。",
  lengthSectionLabel: "回复长度挡位",
  lengthSectionHint: "控制单轮回复的展开程度与结构层次。",
  handoffSectionLabel: "不确定时的人工接管对象",
  handoffSectionHint: "当问题超出知识库范围或置信度不足时，自动整理上下文转接至指定团队。",
  handoffEmptyHint: "暂无可选人工接管对象。",
  backAction: "上一步",
  continueAction: "保存并继续",
  previewHeading: "实时试聊预览",
  previewSubtitle: "切换左侧语气或回复长度，下方助手回复会即时更新。",
  previewLiveBadge: "实时同步",
  resetPreviewAction: "重置试聊",
  samplePromptsLabel: "快捷试聊问题",
  testInputLabel: "输入试聊问题",
  testInputPlaceholder: "输入一个用户常见问题以测试当前语气…",
  sendTestAction: "发送试聊",
  handoffNoticePrefix: (targetName) =>
    `如仍需人工核实，将自动附带对话摘要转接至「${targetName}」。`,
  toneProfessionalLabel: "专业严谨",
  toneProfessionalDesc: "措辞准确规范，突出依据、条件与可执行结论。",
  toneFriendlyLabel: "友好亲和",
  toneFriendlyDesc: "自然温和、具备同理心，拉近与来访用户的距离。",
  toneConciseLabel: "简洁高效",
  toneConciseDesc: "直击核心要点与操作步骤，减少铺垫与冗余。",
  toneConsultativeLabel: "顾问启发",
  toneConsultativeDesc: "围绕用户目标拆解方案，并主动引导下一步决策。",
  lengthShortLabel: "精简",
  lengthShortDesc: "1–2 句直给结论",
  lengthBalancedLabel: "均衡",
  lengthBalancedDesc: "结论加关键步骤",
  lengthDetailedLabel: "详尽",
  lengthDetailedDesc: "分点说明与延展建议",
};

const isOnboardingToneDataEmpty = (data?: OnboardingToneScreenData): boolean => {
  if (!data) return true;
  const hasConfig = Boolean(data.config && Object.keys(data.config).length > 0);
  const hasHandoff = Boolean(data.handoffTargets && data.handoffTargets.length > 0);
  const hasOptions = Boolean(data.toneOptions && data.toneOptions.length > 0);
  return !hasConfig && !hasHandoff && !hasOptions && !data.title;
};

const formatOnboardingToneNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const resolveToneOptions = (
  options: readonly OnboardingToneOption[] | undefined,
  labels: OnboardingToneScreenLabels,
): readonly OnboardingToneOption[] => {
  if (options && options.length > 0) return options;
  return [
    {
      id: "professional",
      label: labels.toneProfessionalLabel,
      description: labels.toneProfessionalDesc,
    },
    { id: "friendly", label: labels.toneFriendlyLabel, description: labels.toneFriendlyDesc },
    { id: "concise", label: labels.toneConciseLabel, description: labels.toneConciseDesc },
    {
      id: "consultative",
      label: labels.toneConsultativeLabel,
      description: labels.toneConsultativeDesc,
    },
  ];
};

const resolveLengthOptions = (
  options: readonly OnboardingLengthOption[] | undefined,
  labels: OnboardingToneScreenLabels,
): readonly OnboardingLengthOption[] => {
  if (options && options.length > 0) return options;
  return [
    { id: "short", label: labels.lengthShortLabel, description: labels.lengthShortDesc },
    { id: "balanced", label: labels.lengthBalancedLabel, description: labels.lengthBalancedDesc },
    { id: "detailed", label: labels.lengthDetailedLabel, description: labels.lengthDetailedDesc },
  ];
};

const pickDefined = <T,>(primary: T | undefined, secondary: T | undefined, fallback: T): T => {
  if (primary !== undefined) return primary;
  if (secondary !== undefined) return secondary;
  return fallback;
};

const buildInitialToneConfig = (
  model: OnboardingToneScreenData,
  defaultConfig?: Partial<OnboardingToneConfig>,
): OnboardingToneConfig => {
  const defaults: Partial<OnboardingToneConfig> = defaultConfig ?? {};
  const base: Partial<OnboardingToneConfig> = model.config ?? {};
  const firstTargetId = model.handoffTargets?.[0]?.id ?? "";
  return {
    assistantName: pickDefined(defaults.assistantName, base.assistantName, ""),
    tone: pickDefined(defaults.tone, base.tone, "professional"),
    responseLength: pickDefined(defaults.responseLength, base.responseLength, "balanced"),
    handoffTargetId: pickDefined(defaults.handoffTargetId, base.handoffTargetId, firstTargetId),
  };
};

const resolveToneMonogram = (name: string): string => {
  const cleaned = name.trim();
  if (!cleaned) return "AI";
  return cleaned.slice(0, 2).toUpperCase();
};

const TONE_OPENERS: Record<OnboardingToneStyle, string> = {
  professional: "依据当前已接入的知识库记录，针对您提到的情况整理结论如下：",
  friendly: "您好，很高兴为您解答！关于您关心的这个问题，我为您先梳理一下：",
  concise: "核心结论如下：",
  consultative: "结合常见团队实践，建议从目标匹配与落地节奏两个维度来看：",
};

const LENGTH_EXPANSIONS: Record<OnboardingResponseLength, string> = {
  short: "已为您定位关键路径，可直接在控制台中完成对应核对与调整。",
  balanced:
    "1. 先在控制台确认当前权限与配额边界；2. 按推荐配置完成联动验证，通常 2 分钟内即可生效。",
  detailed:
    "1. 核对基础配置与前置依赖是否完整；2. 在预发环境执行一轮端到端回归测试，确认回传数据无误；3. 如涉及历史数据迁移或跨团队审批，可提前同步清单以便平滑切换。",
};

const TONE_CLOSERS: Record<OnboardingToneStyle, string> = {
  professional: "如需进一步核验具体条款或账单明细，可随时补充上下文。",
  friendly: "有任何细节拿不准，都可以继续告诉我，我一直都在。",
  concise: "如需继续操作，请回复具体条目编号。",
  consultative: "您当前更看重上线周期，还是权限隔离颗粒度？我可以据此细化下一步方案。",
};

const buildStylizedToneReply = (
  prompt: string,
  config: OnboardingToneConfig,
  handoffTarget: OnboardingHandoffTarget | undefined,
  previewReplies: OnboardingToneReplyMatrix | undefined,
  useMatrix: boolean,
  labels: OnboardingToneScreenLabels,
): string => {
  const custom = useMatrix ? previewReplies?.[config.tone]?.[config.responseLength] : undefined;
  if (custom) return custom;
  const topic = prompt.trim() ? `关于「${prompt.trim()}」，` : "";
  const opener = TONE_OPENERS[config.tone];
  const body = LENGTH_EXPANSIONS[config.responseLength];
  const closer = config.responseLength === "short" ? "" : ` ${TONE_CLOSERS[config.tone]}`;
  const handoff =
    config.responseLength === "detailed" && handoffTarget
      ? ` ${labels.handoffNoticePrefix(handoffTarget.name)}`
      : "";
  return `${topic}${opener}${body}${closer}${handoff}`;
};

const buildDefaultPreviewMessages = (
  model: OnboardingToneScreenData,
): readonly OnboardingToneMessage[] => {
  if (model.initialMessages && model.initialMessages.length > 0) return model.initialMessages;
  const starterPrompt = model.samplePrompts?.[0] ?? "团队版支持哪些权限与人工转接方式？";
  return [
    { id: "preview-user-1", role: "user", text: starterPrompt, timestamp: "刚刚" },
    {
      id: "preview-assistant-1",
      role: "assistant",
      text: "",
      prompt: starterPrompt,
      timestamp: "刚刚",
      handoffSuggested: true,
    },
  ];
};

const useOnboardingToneControlledState = <T,>(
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

const stripOnboardingToneProps = (
  props: OnboardingToneScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    config: _cf,
    defaultConfig: _dc,
    onChangeConfig: _occ,
    onContinue: _oc,
    onBack: _ob,
    onSendTestPrompt: _ost,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface OnboardingToneHeaderProps {
  title?: string;
  subtitle?: string;
  stepNumber: number;
  totalSteps: number;
  steps: readonly OnboardingToneStep[];
  labels: OnboardingToneScreenLabels;
  formatValue?: (value: number) => string;
}

const OnboardingToneStepBar = ({
  steps,
  labels,
}: {
  steps: readonly OnboardingToneStep[];
  labels: OnboardingToneScreenLabels;
}) => {
  const navId = useId();
  if (steps.length === 0) return null;

  return (
    <nav
      aria-label={`${labels.stepsNavLabel} (${navId})`}
      data-slot="onboarding-tone-steps"
      className="flex flex-wrap items-center gap-1.5"
    >
      {steps.map((step, index) => {
        const status = step.status ?? "upcoming";
        return (
          <div
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="inline-flex items-center gap-1.5 rounded-[5px] bg-secondary/60 px-2 py-0.5 text-[11px]"
          >
            <span className={onboardingToneStepBadgeVariants({ status })} aria-hidden="true">
              {status === "completed" ? <Check className="size-2.5" /> : index + 1}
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

const OnboardingToneHeader = ({
  title,
  subtitle,
  stepNumber,
  totalSteps,
  steps,
  labels,
  formatValue,
}: OnboardingToneHeaderProps) => {
  const safeTotal = Math.max(1, totalSteps);
  const progressPercent = Math.min(100, Math.max(8, Math.round((stepNumber / safeTotal) * 100)));

  return (
    <header data-slot="onboarding-tone-header" className="flex flex-col gap-3">
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div
          style={{ width: `${progressPercent}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
          {labels.stepProgress(
            formatOnboardingToneNumber(stepNumber, formatValue),
            formatOnboardingToneNumber(totalSteps, formatValue),
          )}
        </span>
        <OnboardingToneStepBar steps={steps} labels={labels} />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {subtitle ?? labels.defaultSubtitle}
        </p>
      </div>
    </header>
  );
};

interface OnboardingToneFooterProps {
  errorMessage: string;
  labels: OnboardingToneScreenLabels;
  onBack?: () => void;
  onContinue: () => void;
}

const OnboardingToneFooter = ({
  errorMessage,
  labels,
  onBack,
  onContinue,
}: OnboardingToneFooterProps) => (
  <footer
    data-slot="onboarding-tone-footer"
    className="mt-auto flex flex-col gap-2.5 border-t border-border/60 pt-4"
  >
    {errorMessage && (
      <span
        role="alert"
        className="rounded-lg bg-destructive/12 px-3 py-1.5 text-xs font-medium text-destructive"
      >
        {errorMessage}
      </span>
    )}
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        data-slot="onboarding-tone-back"
        onClick={onBack}
        className={cn(onboardingToneSecondaryBtnClass, "h-10")}
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {labels.backAction}
      </button>
      <button
        type="button"
        data-slot="onboarding-tone-continue"
        onClick={onContinue}
        className={cn(onboardingTonePrimaryBtnClass, "flex-1")}
      >
        {labels.continueAction}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </footer>
);
const ToneAssistantNameField = ({
  assistantName,
  labels,
  onChangeName,
}: {
  assistantName: string;
  labels: OnboardingToneScreenLabels;
  onChangeName: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <section data-slot="onboarding-tone-name-card" className={onboardingToneCardClass}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.assistantNameLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.assistantNameHint}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground"
        >
          {resolveToneMonogram(assistantName)}
        </span>
        <input
          id={inputId}
          type="text"
          value={assistantName}
          placeholder={labels.assistantNamePlaceholder}
          onChange={(event) => onChangeName(event.target.value)}
          className={onboardingToneInputClass}
        />
      </div>
    </section>
  );
};

const ToneStyleOptionButton = ({
  option,
  selected,
  onSelect,
}: {
  option: OnboardingToneOption;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="onboarding-tone-style-option"
    onClick={onSelect}
    className={onboardingToneChoiceCardVariants({ selected })}
  >
    <span className="flex w-full items-center justify-between gap-2">
      <span className="text-xs font-semibold text-foreground">{option.label}</span>
      {selected ? (
        <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        option.badge && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {option.badge}
          </span>
        )
      )}
    </span>
    <span className="text-[11px] leading-relaxed text-muted-foreground">{option.description}</span>
  </button>
);

const ToneStyleFieldset = ({
  options,
  selectedTone,
  labels,
  onSelectTone,
}: {
  options: readonly OnboardingToneOption[];
  selectedTone: OnboardingToneStyle;
  labels: OnboardingToneScreenLabels;
  onSelectTone: (tone: OnboardingToneStyle) => void;
}) => (
  <section data-slot="onboarding-tone-style-card" className={onboardingToneCardClass}>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-xs font-medium text-foreground">{labels.toneSectionLabel}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.toneSectionHint}</p>
    </div>
    <fieldset className="m-0 grid grid-cols-1 gap-2 border-0 p-0 @[420px]:grid-cols-2">
      <legend className="sr-only">{labels.toneSectionLabel}</legend>
      {options.map((option) => (
        <ToneStyleOptionButton
          key={option.id}
          option={option}
          selected={option.id === selectedTone}
          onSelect={() => onSelectTone(option.id)}
        />
      ))}
    </fieldset>
  </section>
);

const ToneLengthFieldset = ({
  options,
  selectedLength,
  labels,
  onSelectLength,
}: {
  options: readonly OnboardingLengthOption[];
  selectedLength: OnboardingResponseLength;
  labels: OnboardingToneScreenLabels;
  onSelectLength: (length: OnboardingResponseLength) => void;
}) => (
  <section data-slot="onboarding-tone-length-card" className={onboardingToneCardClass}>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-xs font-medium text-foreground">{labels.lengthSectionLabel}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.lengthSectionHint}</p>
    </div>
    <fieldset className="m-0 flex flex-col gap-1 rounded-xl border-0 bg-secondary/60 p-1 @[380px]:flex-row">
      <legend className="sr-only">{labels.lengthSectionLabel}</legend>
      {options.map((option) => {
        const selected = option.id === selectedLength;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            data-slot="onboarding-tone-length-option"
            onClick={() => onSelectLength(option.id)}
            className={onboardingToneSegmentVariants({ selected })}
          >
            <span className="flex w-full items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-foreground">{option.label}</span>
              {selected && <Check className="size-3 shrink-0 text-primary" aria-hidden="true" />}
            </span>
            <span className="text-[11px] text-muted-foreground">{option.description}</span>
          </button>
        );
      })}
    </fieldset>
  </section>
);

const ToneHandoffOptionRow = ({
  target,
  selected,
  onSelect,
}: {
  target: OnboardingHandoffTarget;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="onboarding-tone-handoff-option"
    onClick={onSelect}
    className={onboardingToneHandoffRowVariants({ selected })}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-[11px] font-semibold text-foreground"
      >
        {target.monogram ?? resolveToneMonogram(target.name)}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-xs font-semibold text-foreground">{target.name}</span>
        {(target.description ?? target.role) && (
          <span className="truncate text-[11px] text-muted-foreground">
            {target.description ?? target.role}
          </span>
        )}
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      {target.sla && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {target.sla}
        </span>
      )}
      {selected && <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />}
    </span>
  </button>
);

const ToneHandoffFieldset = ({
  targets,
  selectedTargetId,
  labels,
  onSelectTarget,
}: {
  targets: readonly OnboardingHandoffTarget[];
  selectedTargetId: string;
  labels: OnboardingToneScreenLabels;
  onSelectTarget: (targetId: string) => void;
}) => (
  <section data-slot="onboarding-tone-handoff-card" className={onboardingToneCardClass}>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-xs font-medium text-foreground">{labels.handoffSectionLabel}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.handoffSectionHint}</p>
    </div>
    {targets.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.handoffEmptyHint}</p>
    ) : (
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="sr-only">{labels.handoffSectionLabel}</legend>
        {targets.map((target) => (
          <ToneHandoffOptionRow
            key={target.id}
            target={target}
            selected={target.id === selectedTargetId}
            onSelect={() => onSelectTarget(target.id)}
          />
        ))}
      </fieldset>
    )}
  </section>
);

interface OnboardingToneFormPanelProps {
  config: OnboardingToneConfig;
  toneOptions: readonly OnboardingToneOption[];
  lengthOptions: readonly OnboardingLengthOption[];
  handoffTargets: readonly OnboardingHandoffTarget[];
  labels: OnboardingToneScreenLabels;
  onPatchConfig: (patch: Partial<OnboardingToneConfig>) => void;
}

const OnboardingToneFormPanel = ({
  config,
  toneOptions,
  lengthOptions,
  handoffTargets,
  labels,
  onPatchConfig,
}: OnboardingToneFormPanelProps) => (
  <div data-slot="onboarding-tone-form-panel" className="flex min-w-0 flex-col gap-5">
    <ToneAssistantNameField
      assistantName={config.assistantName}
      labels={labels}
      onChangeName={(assistantName) => onPatchConfig({ assistantName })}
    />
    <ToneStyleFieldset
      options={toneOptions}
      selectedTone={config.tone}
      labels={labels}
      onSelectTone={(tone) => onPatchConfig({ tone })}
    />
    <ToneLengthFieldset
      options={lengthOptions}
      selectedLength={config.responseLength}
      labels={labels}
      onSelectLength={(responseLength) => onPatchConfig({ responseLength })}
    />
    <ToneHandoffFieldset
      targets={handoffTargets}
      selectedTargetId={config.handoffTargetId}
      labels={labels}
      onSelectTarget={(handoffTargetId) => onPatchConfig({ handoffTargetId })}
    />
  </div>
);
interface TonePreviewTitleMetaProps {
  assistantName: string;
  toneLabel: string;
  lengthLabel: string;
  labels: OnboardingToneScreenLabels;
}

const TonePreviewTitleMeta = ({
  assistantName,
  toneLabel,
  lengthLabel,
  labels,
}: TonePreviewTitleMetaProps) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground"
    >
      {resolveToneMonogram(assistantName)}
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 className="m-0 truncate text-xs font-semibold text-foreground">
          {assistantName.trim() || labels.previewHeading}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10px] font-medium text-success">
          <Sparkles className="size-2.5" aria-hidden="true" />
          {labels.previewLiveBadge}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {toneLabel}
        </span>
        <span className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {lengthLabel}
        </span>
      </div>
    </div>
  </div>
);

interface TonePreviewMessageItemProps {
  message: OnboardingToneMessage;
  index: number;
  config: OnboardingToneConfig;
  handoffTarget: OnboardingHandoffTarget | undefined;
  previewReplies: OnboardingToneReplyMatrix | undefined;
  labels: OnboardingToneScreenLabels;
}

const TonePreviewMessageItem = ({
  message,
  index,
  config,
  handoffTarget,
  previewReplies,
  labels,
}: TonePreviewMessageItemProps) => {
  const isAssistant = message.role === "assistant";
  const content = isAssistant
    ? buildStylizedToneReply(
        message.prompt ?? "",
        config,
        handoffTarget,
        previewReplies,
        index <= 1,
        labels,
      )
    : message.text;

  return (
    <div
      data-slot="onboarding-tone-message"
      data-role={message.role}
      className={onboardingToneBubbleVariants({ role: message.role })}
    >
      <p className="m-0 whitespace-pre-wrap">{content}</p>
      {isAssistant && message.handoffSuggested && handoffTarget && (
        <p className="m-0 mt-2 border-t border-border/60 pt-1.5 text-[11px] text-muted-foreground">
          {labels.handoffNoticePrefix(handoffTarget.name)}
        </p>
      )}
    </div>
  );
};

const TonePreviewSampleChips = ({
  samplePrompts,
  label,
  onSendPrompt,
}: {
  samplePrompts: readonly string[];
  label: string;
  onSendPrompt: (prompt: string) => void;
}) => {
  if (samplePrompts.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 bg-card px-4 py-2.5">
      <span className="sr-only">{label}</span>
      {samplePrompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          data-slot="onboarding-tone-sample-prompt"
          onClick={() => onSendPrompt(prompt)}
          className={onboardingTonePromptChipClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface TonePreviewComposerProps {
  samplePrompts: readonly string[];
  draftPrompt: string;
  labels: OnboardingToneScreenLabels;
  onDraftPromptChange: (value: string) => void;
  onSendPrompt: (prompt: string) => void;
}

const TonePreviewComposer = ({
  samplePrompts,
  draftPrompt,
  labels,
  onDraftPromptChange,
  onSendPrompt,
}: TonePreviewComposerProps) => {
  const inputId = useId();
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draftPrompt.trim();
    if (cleaned) onSendPrompt(cleaned);
  };

  return (
    <>
      <TonePreviewSampleChips
        samplePrompts={samplePrompts}
        label={labels.samplePromptsLabel}
        onSendPrompt={onSendPrompt}
      />
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border/60 bg-card p-3"
      >
        <label htmlFor={inputId} className="sr-only">
          {labels.testInputLabel}
        </label>
        <input
          id={inputId}
          type="text"
          value={draftPrompt}
          placeholder={labels.testInputPlaceholder}
          onChange={(event) => onDraftPromptChange(event.target.value)}
          className={onboardingToneInputClass}
        />
        <button
          type="submit"
          disabled={!draftPrompt.trim()}
          data-slot="onboarding-tone-send-test"
          className={cn(onboardingTonePrimaryBtnClass, "h-9 px-3.5")}
        >
          <Send className="size-3.5" aria-hidden="true" />
          {labels.sendTestAction}
        </button>
      </form>
    </>
  );
};

interface OnboardingTonePreviewBoxProps {
  config: OnboardingToneConfig;
  toneLabel: string;
  lengthLabel: string;
  handoffTarget: OnboardingHandoffTarget | undefined;
  messages: readonly OnboardingToneMessage[];
  previewReplies: OnboardingToneReplyMatrix | undefined;
  samplePrompts: readonly string[];
  draftPrompt: string;
  labels: OnboardingToneScreenLabels;
  onDraftPromptChange: (value: string) => void;
  onSendPrompt: (prompt: string) => void;
  onResetPreview: () => void;
}

const TonePreviewHeaderBar = ({
  assistantName,
  toneLabel,
  lengthLabel,
  labels,
  onReset,
}: TonePreviewTitleMetaProps & { onReset: () => void }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-3">
    <TonePreviewTitleMeta
      assistantName={assistantName}
      toneLabel={toneLabel}
      lengthLabel={lengthLabel}
      labels={labels}
    />
    <button
      type="button"
      data-slot="onboarding-tone-reset-preview"
      onClick={onReset}
      className={cn(onboardingToneSecondaryBtnClass, "h-8 px-2.5")}
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      {labels.resetPreviewAction}
    </button>
  </div>
);

const OnboardingTonePreviewBox = (props: OnboardingTonePreviewBoxProps) => (
  <div
    data-slot="onboarding-tone-preview-box"
    className="box-border flex h-full min-h-[460px] w-full max-w-lg min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <TonePreviewHeaderBar
      assistantName={props.config.assistantName}
      toneLabel={props.toneLabel}
      lengthLabel={props.lengthLabel}
      labels={props.labels}
      onReset={props.onResetPreview}
    />
    <p className="m-0 border-b border-border/60 bg-secondary/30 px-4 py-2 text-[11px] text-muted-foreground">
      {props.labels.previewSubtitle}
    </p>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-live="polite"
      className={onboardingToneChatScrollClass}
    >
      {props.messages.map((message, index) => (
        <TonePreviewMessageItem
          key={message.id}
          message={message}
          index={index}
          config={props.config}
          handoffTarget={props.handoffTarget}
          previewReplies={props.previewReplies}
          labels={props.labels}
        />
      ))}
    </div>
    <TonePreviewComposer
      samplePrompts={props.samplePrompts}
      draftPrompt={props.draftPrompt}
      labels={props.labels}
      onDraftPromptChange={props.onDraftPromptChange}
      onSendPrompt={props.onSendPrompt}
    />
  </div>
);
const useOnboardingToneMessages = (
  model: OnboardingToneScreenData,
  config: OnboardingToneConfig,
  onSendTestPrompt?: (prompt: string, config: OnboardingToneConfig) => void,
) => {
  const [messages, setMessages] = useState<readonly OnboardingToneMessage[]>(() =>
    buildDefaultPreviewMessages(model),
  );
  const [draftPrompt, setDraftPrompt] = useState("");

  const handleSendPrompt = useCallback(
    (prompt: string) => {
      const cleaned = prompt.trim();
      if (!cleaned) return;
      const turnId = `${Date.now()}-${messages.length + 1}`;
      setMessages((prev) => [
        ...prev,
        { id: `user-${turnId}`, role: "user", text: cleaned },
        {
          id: `assistant-${turnId}`,
          role: "assistant",
          text: "",
          prompt: cleaned,
          handoffSuggested: true,
        },
      ]);
      setDraftPrompt("");
      onSendTestPrompt?.(cleaned, config);
    },
    [config, messages.length, onSendTestPrompt],
  );

  const handleResetPreview = useCallback(() => {
    setMessages(buildDefaultPreviewMessages(model));
    setDraftPrompt("");
  }, [model]);

  return { messages, draftPrompt, setDraftPrompt, handleSendPrompt, handleResetPreview };
};

const useOnboardingToneConfigActions = <TSource,>(
  props: OnboardingToneScreenProps<TSource>,
  model: OnboardingToneScreenData,
  labels: OnboardingToneScreenLabels,
) => {
  const [config, setConfig] = useOnboardingToneControlledState<OnboardingToneConfig>(
    props.config,
    buildInitialToneConfig(model, props.defaultConfig),
    props.onChangeConfig,
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handlePatchConfig = useCallback(
    (patch: Partial<OnboardingToneConfig>) => {
      if (patch.assistantName !== undefined && errorMessage) setErrorMessage("");
      setConfig({ ...config, ...patch });
    },
    [config, errorMessage, setConfig],
  );

  const handleContinue = useCallback(() => {
    const trimmedName = config.assistantName.trim();
    if (!trimmedName) {
      setErrorMessage(labels.assistantNameRequiredError);
      return;
    }
    setErrorMessage("");
    props.onContinue?.({ ...config, assistantName: trimmedName });
  }, [config, labels.assistantNameRequiredError, props]);

  return { config, errorMessage, handlePatchConfig, handleContinue };
};

const useOnboardingToneState = <TSource,>(props: OnboardingToneScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingToneScreenData, TSource>(props);
  const model = useMemo<OnboardingToneScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingToneScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_TONE_LABELS, ...props.labels }),
    [props.labels],
  );
  const toneOptions = useMemo(
    () => resolveToneOptions(model.toneOptions, labels),
    [model.toneOptions, labels],
  );
  const lengthOptions = useMemo(
    () => resolveLengthOptions(model.lengthOptions, labels),
    [model.lengthOptions, labels],
  );
  const handoffTargets = useMemo(() => model.handoffTargets ?? [], [model.handoffTargets]);
  const actions = useOnboardingToneConfigActions(props, model, labels);
  const preview = useOnboardingToneMessages(model, actions.config, props.onSendTestPrompt);
  const currentToneLabel =
    toneOptions.find((item) => item.id === actions.config.tone)?.label ??
    labels.toneProfessionalLabel;
  const currentLengthLabel =
    lengthOptions.find((item) => item.id === actions.config.responseLength)?.label ??
    labels.lengthBalancedLabel;
  const currentHandoffTarget = handoffTargets.find(
    (item) => item.id === actions.config.handoffTargetId,
  );

  return {
    model,
    labels,
    toneOptions,
    lengthOptions,
    handoffTargets,
    ...actions,
    ...preview,
    currentToneLabel,
    currentLengthLabel,
    currentHandoffTarget,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingToneDataEmpty(adapted)),
  };
};

const OnboardingToneLeftPane = <TSource,>({
  state,
  formatValue,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingToneState<TSource>>;
  formatValue?: (value: number) => string;
  onBack?: () => void;
}) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={cn(
      onboardingToneScrollClass,
      "border-b border-border/60 @[880px]:border-r @[880px]:border-b-0",
    )}
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5">
      <OnboardingToneHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        stepNumber={state.model.stepNumber ?? 3}
        totalSteps={state.model.totalSteps ?? 4}
        steps={state.model.steps ?? []}
        labels={state.labels}
        formatValue={formatValue}
      />
      <OnboardingToneFormPanel
        config={state.config}
        toneOptions={state.toneOptions}
        lengthOptions={state.lengthOptions}
        handoffTargets={state.handoffTargets}
        labels={state.labels}
        onPatchConfig={state.handlePatchConfig}
      />
      <OnboardingToneFooter
        errorMessage={state.errorMessage}
        labels={state.labels}
        onBack={onBack}
        onContinue={state.handleContinue}
      />
    </div>
  </section>
);

const OnboardingToneBody = <TSource,>({
  state,
  formatValue,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingToneState<TSource>>;
  formatValue?: (value: number) => string;
  onBack?: () => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-[minmax(360px,48%)_minmax(0,1fr)]">
    <OnboardingToneLeftPane state={state} formatValue={formatValue} onBack={onBack} />
    <section className="box-border flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center bg-secondary/35 p-4 @[640px]:p-6 @[880px]:p-8">
      <OnboardingTonePreviewBox
        config={state.config}
        toneLabel={state.currentToneLabel}
        lengthLabel={state.currentLengthLabel}
        handoffTarget={state.currentHandoffTarget}
        messages={state.messages}
        previewReplies={state.model.previewReplies}
        samplePrompts={state.model.samplePrompts ?? []}
        draftPrompt={state.draftPrompt}
        labels={state.labels}
        onDraftPromptChange={state.setDraftPrompt}
        onSendPrompt={state.handleSendPrompt}
        onResetPreview={state.handleResetPreview}
      />
    </section>
  </div>
);

export const OnboardingToneScreen = <TSource = OnboardingToneScreenData,>(
  props: OnboardingToneScreenProps<TSource>,
) => {
  const state = useOnboardingToneState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingToneProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-tone-screen"
      className={cn(onboardingToneRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingToneBody state={state} formatValue={props.formatValue} onBack={props.onBack} />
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
