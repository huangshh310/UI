/**
 * OnboardingWizardBlock 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export type OnboardingWizardVariant = "card" | "embedded" | "elevated";

/** 可选的部署区域，由使用者提供 */
export interface OnboardingRegion {
  /** 稳定标识，作为表单值 region */
  id: string;
  /** 区域名称 */
  label: string;
  /** 区域卡片右上角的补充信息，例如延迟 */
  hint?: string;
  disabled?: boolean;
}

/** 向导表单值 */
export interface OnboardingValue {
  workspace: string;
  /** 选中区域的 id */
  region: string;
  sso: boolean;
  audit: boolean;
  /** 团队口令，未填写时为空字符串 */
  otp: string;
}

/** 点击完成时回调的完整表单 */
export type OnboardingResult = OnboardingValue;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface OnboardingWizardLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  progress: string;
  stepCounter: (step: number, total: number) => string;
  back: string;
  next: string;
  finish: string;
  restart: string;
  profileStep: string;
  profileStepHint: string;
  securityStep: string;
  securityStepHint: string;
  confirmStep: string;
  confirmStepHint: string;
  profileHeading: string;
  workspace: string;
  workspacePlaceholder: string;
  workspaceRequired: string;
  region: string;
  securityHeading: string;
  sso: string;
  ssoDescription: string;
  audit: string;
  auditDescription: string;
  otp: (length: number) => string;
  otpGroup: string;
  confirmHeading: string;
  security: string;
  ssoOn: string;
  ssoOff: string;
  auditOn: string;
  doneTitle: string;
  doneDescription: (workspace: string, region: string) => string;
}

export interface OnboardingWizardBlockProps extends Omit<
  ComponentProps<"div">,
  "title" | "defaultValue" | "onChange" | "children"
> {
  /** 向导主标题；省略时使用 labels.title */
  title?: ReactNode;
  /** 向导副标题 */
  description?: ReactNode;
  /** 容器视觉变体 */
  variant?: OnboardingWizardVariant;
  /** 可选的部署区域；为空时不渲染区域选择 */
  regions?: OnboardingRegion[];
  /** 团队口令位数 */
  otpLength?: number;
  /** 受控表单值 */
  value?: OnboardingValue;
  /** 非受控初始表单值；region 缺省取 regions[0] */
  defaultValue?: Partial<OnboardingValue>;
  onValueChange?: (value: OnboardingValue) => void;
  /** 受控步骤：0 基础信息、1 安全策略、2 确认、3 已完成 */
  step?: number;
  /** 非受控初始步骤 */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** 是否允许点击已完成步骤直接回跳 */
  allowStepJump?: boolean;
  /** 禁用全部输入与操作 */
  disabled?: boolean;
  /** 外部错误提示（例如提交失败），以 role=alert 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<OnboardingWizardLabels>;
  /** 点击完成时回调完整表单；未提供时不渲染完成按钮 */
  onComplete?: (result: OnboardingResult) => void;
}
