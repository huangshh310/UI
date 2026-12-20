import type { ComponentDoc } from "./registry.types";

export const ONBOARDING_WIZARD_BLOCK_DOC: ComponentDoc = {
  slug: "onboarding-wizard-block",
  name: "Onboarding Wizard Block",
  description:
    "由 StretchSwitch、OtpInput 与 NumberFlow 组合的三步工作区初始化引导向导区块。区域选项由使用者提供，表单值与步骤支持受控，完成时回调完整表单，文案可经 labels 覆盖。",
  category: "blocks",
  registryName: "onboarding-wizard-block",
  createdAt: "2026-11-22",
  usage: `import { useState } from "react";
import {
  OnboardingWizardBlock,
  type OnboardingRegion,
  type OnboardingValue,
} from "@/components/ui/onboarding-wizard-block";

export function WorkspaceSetup({ regions, createWorkspace, submitError }: {
  regions: OnboardingRegion[];
  createWorkspace: (value: OnboardingValue) => void;
  submitError?: string;
}) {
  const [value, setValue] = useState<OnboardingValue>({
    workspace: "",
    region: regions[0]?.id ?? "",
    sso: true,
    audit: true,
    otp: "",
  });
  const [step, setStep] = useState(0);

  return (
    <OnboardingWizardBlock
      regions={regions}
      value={value}
      onValueChange={setValue}
      step={step}
      onStepChange={setStep}
      error={submitError}
      onComplete={createWorkspace}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三步工作区引导与安全策略绑定",
      description:
        "依次完成命名选区、SSO 与 4 位口令绑定、摘要确认，配备顶部弹性进度条、步骤回跳与重新配置。",
      file: "onboarding-wizard-block/basic.tsx",
    },
    {
      slug: "embedded",
      name: "紧凑内嵌容器模式",
      description:
        'variant="embedded" 的紧凑容器，同时演示受控表单值与受控步骤：外部状态实时同步草稿并可驱动向导步骤。',
      file: "onboarding-wizard-block/embedded.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "向导主标题。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "向导副标题，省略时不渲染。",
    },
    {
      name: "variant",
      type: '"card" | "embedded" | "elevated"',
      defaultValue: '"card"',
      description: "容器表面与投影变体。",
    },
    {
      name: "regions",
      type: "OnboardingRegion[]",
      defaultValue: "—",
      description: "可选部署区域（id、label、可选 hint 与 disabled）；为空时不渲染区域选择。",
    },
    {
      name: "otpLength",
      type: "number",
      defaultValue: "4",
      description: "团队口令位数。",
    },
    {
      name: "value",
      type: "OnboardingValue",
      defaultValue: "—",
      description: "受控表单值：workspace、region、sso、audit、otp。",
    },
    {
      name: "defaultValue",
      type: "Partial<OnboardingValue>",
      defaultValue: "—",
      description: "非受控初始表单值；region 缺省取第一个可用区域。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "—",
      description: "受控步骤：0 基础信息、1 安全策略、2 确认、3 已完成。",
    },
    {
      name: "defaultStep",
      type: "number",
      defaultValue: "0",
      description: "非受控初始步骤。",
    },
    {
      name: "allowStepJump",
      type: "boolean",
      defaultValue: "true",
      description: "是否允许点击已完成步骤直接回跳。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用全部输入、开关、区域选择与按钮。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "外部错误提示（例如提交失败），以 role=alert 播报。",
    },
    {
      name: "labels",
      type: "Partial<OnboardingWizardLabels>",
      defaultValue: "DEFAULT_ONBOARDING_WIZARD_LABELS",
      description: "覆盖内部文案：步骤名、按钮、字段名、校验提示、完成态等。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，其余原生 div 属性同样透传。",
    },
    {
      name: "onValueChange",
      type: "(value: OnboardingValue) => void",
      defaultValue: "—",
      description: "任一字段变化时回调完整表单值。",
    },
    {
      name: "onStepChange",
      type: "(step: number) => void",
      defaultValue: "—",
      description: "切换步骤（下一步、上一步、回跳、重新配置）时触发。",
    },
    {
      name: "onComplete",
      type: "(result: OnboardingResult) => void",
      defaultValue: "—",
      description: "确认步点击完成时回调完整表单；未提供时不渲染完成按钮。",
    },
  ],
  accessibility: [
    "步骤指示器为当前激活步声明 aria-current=step，区域卡片位于具名 group 中并暴露 aria-pressed 状态。",
    "工作区名称为必填：为空时阻止前进，输入框标记 aria-invalid 并以 role=alert 播报提示；外部 error 同样以 alert 播报。",
    "表单输入框、区域选择按钮、StretchSwitch 与 OtpInput 均具备完整可访问名称与单层焦点环。",
    "减弱动效偏好下步骤切换与顶部进度条均直接更新，不阻塞键盘操作。",
  ],
};
