"use client";

import { OnboardingBrandScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_BRAND_SAMPLE_DATA } from "./data";

export default function OnboardingBrandScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <OnboardingBrandScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ONBOARDING_BRAND_SAMPLE_DATA}
        onChangeBrand={(brand) =>
          setLastEvent(`实时更新品牌：${brand.companyName}（${brand.aliases.length} 个别名）`)
        }
        onBack={() => setLastEvent("返回第 1 步：知识来源域名配置")}
        onContinue={(brand) =>
          setLastEvent(`已保存品牌身份：${brand.companyName}，别名：${brand.aliases.join("、")}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
