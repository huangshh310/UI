"use client";

import { OnboardingWizardBlock, type OnboardingValue } from "@matt-ui/motion";
import { useState } from "react";
import { ONBOARDING_REGIONS } from "./data";

/** 受控表单值与步骤：外部状态可随时读取草稿或把向导拉回任一步 */
export default function OnboardingWizardBlockEmbeddedDemo() {
  const [value, setValue] = useState<OnboardingValue>({
    workspace: "Design Systems Lab",
    region: "ap-southeast-1",
    sso: false,
    audit: true,
    otp: "",
  });
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState("");

  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <OnboardingWizardBlock
        variant="embedded"
        title="快速创建子工作区"
        description="面向弹窗或分栏场景的紧凑子工作区引导。"
        regions={ONBOARDING_REGIONS}
        value={value}
        onValueChange={setValue}
        step={step}
        onStepChange={setStep}
        onComplete={(result) => setSubmitted(result.workspace)}
      />
      <p className="m-0 font-mono text-[11px] text-muted-foreground">
        step={step} · workspace=「{value.workspace}」 · region={value.region}
        {submitted && ` · 已提交「${submitted}」`}
      </p>
    </div>
  );
}
