/**
 * OnboardingWizardBlock 的默认文案与表单初值。
 */
import type {
  OnboardingRegion,
  OnboardingValue,
  OnboardingWizardLabels,
} from "./onboarding-wizard-block.types.js";

/** 表单步骤数；step 等于该值表示已完成 */
export const ONBOARDING_STEP_COUNT = 3;

export const DEFAULT_ONBOARDING_WIZARD_LABELS: OnboardingWizardLabels = {
  title: "初始化你的团队工作区",
  progress: "完成度",
  stepCounter: (step, total) => `第 ${step} / ${total} 步`,
  back: "上一步",
  next: "下一步",
  finish: "完成初始化",
  restart: "重新配置",
  profileStep: "基础信息",
  profileStepHint: "命名与默认区域",
  securityStep: "安全策略",
  securityStepHint: "SSO 与团队口令",
  confirmStep: "确认启动",
  confirmStepHint: "核对配置并完成",
  profileHeading: "工作区基础信息",
  workspace: "工作区名称",
  workspacePlaceholder: "输入工作区名称",
  workspaceRequired: "请输入工作区名称",
  region: "默认部署区域",
  securityHeading: "安全与发布策略",
  sso: "强制企业单点登录（SSO）",
  ssoDescription: "所有新加入成员需通过企业身份源认证。",
  audit: "自动无障碍巡检门禁",
  auditDescription: "每次发布前自动执行无障碍检查。",
  otp: (length) => `可选：输入 ${length} 位团队口令完成绑定`,
  otpGroup: "团队安全口令",
  confirmHeading: "确认并启动工作区",
  security: "安全与门禁",
  ssoOn: "已开启 SSO 强制校验",
  ssoOff: "标准邮箱登录",
  auditOn: "无障碍巡检",
  doneTitle: "初始化已完成",
  doneDescription: (workspace, region) =>
    region
      ? `「${workspace}」已提交初始化，默认区域为 ${region}。`
      : `「${workspace}」已提交初始化。`,
};

export const createInitialValue = (
  defaultValue: Partial<OnboardingValue> | undefined,
  regions: OnboardingRegion[] | undefined,
): OnboardingValue => ({
  workspace: "",
  region: regions?.find((item) => !item.disabled)?.id ?? "",
  sso: true,
  audit: true,
  otp: "",
  ...defaultValue,
});

export const clampStep = (step: number) =>
  Math.min(ONBOARDING_STEP_COUNT, Math.max(0, Math.trunc(step)));

/** 选中区域的展示名；找不到时回退为 id */
export const regionLabel = (regions: OnboardingRegion[] | undefined, id: string) =>
  regions?.find((item) => item.id === id)?.label ?? id;
