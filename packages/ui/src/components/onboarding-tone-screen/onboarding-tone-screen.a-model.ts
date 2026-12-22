import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  OnboardingHandoffTarget,
  OnboardingLengthOption,
  OnboardingResponseLength,
  OnboardingToneConfig,
  OnboardingToneMessage,
  OnboardingToneOption,
  OnboardingToneReplyMatrix,
  OnboardingToneScreenBaseProps,
  OnboardingToneScreenData,
  OnboardingToneScreenLabels,
  OnboardingToneStyle,
} from "./onboarding-tone-screen.types.js";

export const DEFAULT_ONBOARDING_TONE_LABELS: OnboardingToneScreenLabels = {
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

export const isOnboardingToneDataEmpty = (data?: OnboardingToneScreenData): boolean => {
  if (!data) return true;
  const hasConfig = Boolean(data.config && Object.keys(data.config).length > 0);
  const hasHandoff = Boolean(data.handoffTargets && data.handoffTargets.length > 0);
  const hasOptions = Boolean(data.toneOptions && data.toneOptions.length > 0);
  return !hasConfig && !hasHandoff && !hasOptions && !data.title;
};

export const formatOnboardingToneNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const resolveToneOptions = (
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

export const resolveLengthOptions = (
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

const pickDefined = <T>(primary: T | undefined, secondary: T | undefined, fallback: T): T => {
  if (primary !== undefined) return primary;
  if (secondary !== undefined) return secondary;
  return fallback;
};

export const buildInitialToneConfig = (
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

export const resolveToneMonogram = (name: string): string => {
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

export const buildStylizedToneReply = (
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

export const buildDefaultPreviewMessages = (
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

export const useOnboardingToneControlledState = <T>(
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

export const stripOnboardingToneProps = (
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
