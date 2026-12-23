import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  OnboardingBrandScreenBaseProps,
  OnboardingBrandScreenData,
  OnboardingBrandScreenLabels,
  OnboardingBrandValue,
} from "./onboarding-brand-screen.types.js";

export const DEFAULT_ONBOARDING_BRAND_LABELS: OnboardingBrandScreenLabels = {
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

export const isOnboardingBrandDataEmpty = (data?: OnboardingBrandScreenData): boolean => {
  if (!data) return true;
  const hasAliases = (data.aliases?.length ?? 0) > 0;
  const hasRecommended = (data.recommendedAliases?.length ?? 0) > 0;
  return !data.title && !data.companyName && !hasAliases && !hasRecommended;
};

export const formatBrandNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const resolveBrandStepProgress = (stepBadge?: string): number => {
  if (!stepBadge || stepBadge.length > 80) return 100;
  const match = /(\d+)\s*\/\s*(\d+)/.exec(stepBadge);
  if (!match) return 100;
  const current = Number(match[1]);
  const total = Number(match[2]);
  if (!total || current <= 0) return 100;
  return Math.min(100, Math.max(8, Math.round((current / total) * 100)));
};

export const normalizeBrandAliases = (aliases?: readonly string[]): string[] => {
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

export const buildInitialBrandValue = (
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

export const hasBrandAlias = (aliases: readonly string[], candidate: string): boolean => {
  const key = candidate.trim().toLowerCase();
  return aliases.some((item) => item.trim().toLowerCase() === key);
};

export const deriveBrandMonogram = (brand: OnboardingBrandValue): string => {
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

export const stripOnboardingBrandProps = (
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
