import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  OnboardingReadyCheckItem,
  OnboardingReadyLaunchPayload,
  OnboardingReadyScreenBaseProps,
  OnboardingReadyScreenData,
  OnboardingReadyScreenLabels,
} from "./onboarding-ready-screen.types.js";

export const DEFAULT_ONBOARDING_READY_LABELS: OnboardingReadyScreenLabels = {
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

export const isOnboardingReadyDataEmpty = (data?: OnboardingReadyScreenData): boolean => {
  if (!data) return true;
  const hasSources = Boolean(data.sources && data.sources.length > 0);
  return !hasSources && !data.brand && !data.tone && !data.handoff;
};

export const formatOnboardingReadyNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const resolveReadyBrandMonogram = (name: string, monogram?: string): string => {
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

export const deriveReadyChecks = (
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

export interface OnboardingReadyCheckStats {
  passed: number;
  warnings: number;
  failed: number;
  total: number;
  percent: number;
}

export const summarizeReadyChecks = (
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

export const buildReadyLaunchPayload = (
  model: OnboardingReadyScreenData,
  stats: OnboardingReadyCheckStats,
): OnboardingReadyLaunchPayload => ({
  assistantName: model.tone?.assistantName ?? "",
  brandName: model.brand?.name ?? "",
  sourceCount: model.sources?.length ?? 0,
  passedChecks: stats.passed,
  totalChecks: stats.total,
});

export const useOnboardingReadyControlledState = <T>(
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

export const stripOnboardingReadyProps = (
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
