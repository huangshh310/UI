/**
 * OnboardingWizardBlock 示例数据。组件不内置任何区域选项，这里的数据只服务于展示站示例。
 */
import type { OnboardingRegion } from "@matt-ui/motion";

export const ONBOARDING_REGIONS: OnboardingRegion[] = [
  { id: "ap-northeast-1", label: "东京（ap-northeast-1）", hint: "18ms" },
  { id: "ap-southeast-1", label: "新加坡（ap-southeast-1）", hint: "32ms" },
  { id: "eu-central-1", label: "法兰克福（eu-central-1）", hint: "96ms" },
];
