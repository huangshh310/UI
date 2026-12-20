"use client";

import { OnboardingWizardBlock, type OnboardingResult } from "@matt-ui/motion";
import { useState } from "react";
import { ONBOARDING_REGIONS } from "./data";

export default function OnboardingWizardBlockBasicDemo() {
  const [result, setResult] = useState<OnboardingResult>();
  const region = ONBOARDING_REGIONS.find((item) => item.id === result?.region);
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <OnboardingWizardBlock
        description="按步骤完成基础信息、访问安全与 Registry 同步配置。"
        regions={ONBOARDING_REGIONS}
        defaultValue={{ workspace: "matt-ui Studio" }}
        onComplete={setResult}
      />
      {result && (
        <p className="m-0 font-mono text-xs text-muted-foreground">
          已提交「{result.workspace}」在 {region?.label ?? result.region} 的初始化
          {result.otp ? ` · 口令 ${result.otp.length} 位` : ""}
        </p>
      )}
    </div>
  );
}
