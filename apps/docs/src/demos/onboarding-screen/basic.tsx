"use client";

import { OnboardingScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_SAMPLE_DATA } from "./data";

export default function OnboardingScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <OnboardingScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={ONBOARDING_SAMPLE_DATA}
        onStepChange={(stepId) => setLastEvent(`切换引导阶段：${stepId}`)}
        onSaveWorkspace={(workspace) =>
          setLastEvent(`已保存工作区：${workspace.name}（${workspace.teamSize}）`)
        }
        onToggleTool={(toolId, enabled) =>
          setLastEvent(`工具 ${toolId} 已${enabled ? "开启" : "关闭"}`)
        }
        onInviteMember={(member) => setLastEvent(`已向 ${member.email} 发送 ${member.role} 邀请`)}
        onCreateAgent={(agent) => setLastEvent(`已创建首位智能体：${agent.name}（${agent.role}）`)}
        onFinishOnboarding={(summary) =>
          setLastEvent(
            `引导完成，进入工作台：已完成 ${summary.completedSteps.length} 项配置，开启 ${summary.enabledToolIds.length} 项工具`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
