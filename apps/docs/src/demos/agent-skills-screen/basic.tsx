"use client";

import { AgentSkillsScreen } from "@matt-ui/screens";
import { AGENT_SKILLS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentSkillsScreenBasicDemo() {
  return (
    <AgentSkillsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_SKILLS_SAMPLE_DATA}
      defaultSelectedSkillId="skill-incident-triage"
      onToggleSkill={noop}
      onInstallSkill={noop}
      onSelectSkill={noop}
    />
  );
}
