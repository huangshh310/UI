"use client";

import { AgentSkillsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_SKILLS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentSkillsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentSkillsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_SKILLS_SAMPLE_DATA}
        defaultSelectedSkillId="skill-incident-triage"
        onToggleSkill={(skill, enabled) =>
          setLastEvent(`已${enabled ? "启用" : "停用"}技能：${skill.name}`)
        }
        onInstallSkill={(skill) => setLastEvent(`已安装技能：${skill.name}`)}
        onSelectSkill={(skill) =>
          setLastEvent(skill ? `正在抽屉中查看技能：${skill.name}` : "已关闭技能详情抽屉")
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
