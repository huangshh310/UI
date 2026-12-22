"use client";

import { OnboardingToneScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_TONE_SAMPLE_DATA } from "./data";

export default function OnboardingToneScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <OnboardingToneScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ONBOARDING_TONE_SAMPLE_DATA}
        onChangeConfig={(config) =>
          setLastEvent(
            `已更新配置：${config.assistantName || "未命名"} · 语气=${config.tone} · 长度=${config.responseLength} · 转接=${config.handoffTargetId}`,
          )
        }
        onSendTestPrompt={(prompt, config) =>
          setLastEvent(
            `试聊发送：「${prompt}」（当前风格：${config.tone}/${config.responseLength}）`,
          )
        }
        onBack={() => setLastEvent("返回上一步：品牌名称与简称")}
        onContinue={(config) =>
          setLastEvent(`保存人设配置「${config.assistantName}」并前往第 4 步：上线就绪`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
