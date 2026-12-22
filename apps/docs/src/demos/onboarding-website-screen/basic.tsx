"use client";

import { OnboardingWebsiteScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_WEBSITE_SAMPLE_DATA } from "./data";

export default function OnboardingWebsiteScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <OnboardingWebsiteScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ONBOARDING_WEBSITE_SAMPLE_DATA}
        onAddSource={(source) =>
          setLastEvent(
            `已添加知识来源：${source.url}（分类：${source.categoryLabel ?? source.category}）`,
          )
        }
        onRemoveSource={(source) => setLastEvent(`已移除知识来源：${source.url}`)}
        onContinue={(sources) =>
          setLastEvent(`确认 ${sources.length} 个知识来源，进入品牌身份配置`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
