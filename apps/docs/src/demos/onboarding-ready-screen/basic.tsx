"use client";

import { OnboardingReadyScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_READY_SAMPLE_DATA } from "./data";

export default function OnboardingReadyScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <OnboardingReadyScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ONBOARDING_READY_SAMPLE_DATA}
        onEditSection={(sectionId) => setLastEvent(`跳转到配置分区编辑：${sectionId}`)}
        onBack={() => setLastEvent("返回上一步：人设与语气配置")}
        onLaunchAssistant={(payload) =>
          setLastEvent(
            `已激活助手「${payload.assistantName}」（品牌：${payload.brandName} · 来源：${payload.sourceCount} 项 · 自检 ${payload.passedChecks}/${payload.totalChecks} 通过）`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
